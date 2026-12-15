import { Router } from 'express'
import { Op, col, fn, where as condition } from 'sequelize'
import { authentifier } from '../middlewares/auth.js'
import { Categorie, Disponibilite, Entreprise, Service, User } from '../models/index.js'
import { notesParService } from '../utils/avis.js'
import { clientConnecte } from '../utils/comptes.js'
import { obtenirZoneCarree } from '../utils/distance.js'
import { favorisDuClient } from '../utils/favoris.js'
import favorisRoutes from './favoris.js'
import HttpError from '../utils/HttpError.js'
import { estVide, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

const router = Router()
const RAYON_PAR_DEFAUT_KM = 25
const PAR_PAGE_PAR_DEFAUT = 6
const PAR_PAGE_MAXIMUM = 50

router.use('/favoris', favorisRoutes)

// La liste reste publique : le jeton, s’il est envoyé, sert seulement à trouver l’adresse du client.
// Un jeton invalide ou expiré est ignoré : la personne voit la liste comme un visiteur.
const lireSession = (req, res, next) => (req.get('Authorization') ? authentifier(req, res, next).catch(() => next()) : next())

// Le compte de l’entreprise doit être actif, comme pour la fiche.
const COMPTE_ACTIF = { model: User, as: 'utilisateur', attributes: [], where: { actif: true } }

// Une coordonnée envoyée par le navigateur : un nombre décimal, entre −maximum et maximum.
const estCoordonnee = (valeur, maximum) => /^-?\d{1,3}(\.\d+)?$/.test(valeur) && Math.abs(valeur) <= maximum

// Liste publique, une page à la fois : nom de l’entreprise ou du service (q), catégorie (categorieId), tri par prix (tri),
// rayon en km (rayonKm) autour de l’adresse du client connecté ou de la position du visiteur (lat, lng), page et parPage.
router.get('/', lireSession, async (req, res) => {
  const { q, categorieId, tri, rayonKm, lat, lng, page, parPage } = req.query
  const favoris = req.query.favoris
  rejeterInvalides({
    q: q === undefined || typeof q === 'string' ? null : 'Format invalide.',
    categorieId: estVide(categorieId) || /^\d{1,10}$/.test(categorieId) ? null : 'Catégorie invalide.',
    favoris: estVide(favoris) || ['0', '1'].includes(favoris) ? null : 'Filtre de favoris invalide.',
    /*
    favorisId: estVide(favorisId) || /^\d{1,10}$/.test(categorieId) ? null : 'Catégorie invalide.',
    */
    tri: estVide(tri) || ['prix_asc', 'prix_desc'].includes(tri) ? null : 'Tri attendu : prix_asc ou prix_desc.',
    rayonKm: estVide(rayonKm) || (/^\d{1,4}$/.test(rayonKm) && Number(rayonKm) > 0) ? null : 'Rayon invalide.',
    lat: estVide(lat) || estCoordonnee(lat, 90) ? null : 'Latitude invalide.',
    lng: estVide(lng) || estCoordonnee(lng, 180) ? null : 'Longitude invalide.',
    page: estVide(page) || /^[1-9]\d{0,6}$/.test(page) ? null : 'Page invalide.',
    parPage: estVide(parPage) || (/^\d{1,2}$/.test(parPage) && parPage >= 1 && parPage <= PAR_PAGE_MAXIMUM) ? null : `Nombre par page attendu : de 1 à ${PAR_PAGE_MAXIMUM}.`,
  })
  const numero = estVide(page) ? 1 : Number(page)
  const taille = estVide(parPage) ? PAR_PAGE_PAR_DEFAUT : Number(parPage)

  // Le centre du rayon : l’adresse du client connecté s’il en a une, sinon la position envoyée (lat et lng ensemble).
  // Cette position sert à cette recherche seulement : elle n’est jamais enregistrée. Sans centre, rayonKm est ignoré.
  const where = {}
  const client = req.utilisateur?.role === 'client' ? await clientConnecte(req) : null
  let centre = null
  if (client?.latitude != null) centre = { lat: client.latitude, lng: client.longitude }
  else if (!estVide(lat) && !estVide(lng)) centre = { lat, lng }
  if (centre) {
    const { latMin, lngMin, latMax, lngMax } = obtenirZoneCarree(
      Number(centre.lat),
      Number(centre.lng),
      estVide(rayonKm) ? RAYON_PAR_DEFAUT_KM : Number(rayonKm),
    )
    where.latitude = { [Op.between]: [latMin, latMax] }
    where.longitude = { [Op.between]: [lngMin, lngMax] }
  }

  // La recherche se fait dans la base avec LIKE, qui ignore déjà les majuscules et les accents (collation utf8mb4_unicode_ci).
  // Reste l’apostrophe : la courbe devient droite des deux côtés. Les caractères % et _, spéciaux pour LIKE, sont pris tels quels.
  const motif = `%${(q ?? '').trim().replace(/’/g, "'").replace(/[\\%_]/g, '\\$&')}%`
  const nomContient = (colonne) => condition(fn('REPLACE', col(colonne), '’', "'"), { [Op.like]: motif })

  // Les services gardés : actifs, d’une catégorie active, dans la catégorie choisie ;
  // tous si le nom de l’entreprise correspond à la recherche, sinon ceux dont le nom correspond.
  const services = (attributs, attributsCategorie) => ({
    model: Service,
    as: 'services',
    required: false, // Garde l’entreprise qui n’a aucun service à montrer : à cause du where, la jointure serait sinon obligatoire.
    where: {
      actif: true,
      ...(estVide(categorieId) ? {} : { categorieId }),
      [Op.or]: [nomContient('Entreprise.nom'), nomContient('services.nom')],
    },
    attributes: attributs,
    include: { model: Categorie, as: 'categorie', attributes: attributsCategorie, where: { actif: true } },
    /*
    include: { model: Favoris, as: 'favoris', attributes: attributsFavoris, where: { actif: true } }, 
    */
  })

  // Une entreprise reste dans la liste si un de ses services est gardé ; sans filtre de catégorie, son nom suffit, même sans service.
  where[Op.or] = [{ '$services.id$': { [Op.ne]: null } }, ...(estVide(categorieId) ? [nomContient('Entreprise.nom')] : [])]
  const filtre = { where, include: [COMPTE_ACTIF, services([], [])] }

  if (favoris === '1') {
    if (!req.utilisateur) throw new HttpError(401, 'Authentification requise.')
    if (!client) throw new HttpError(403, 'Accès réservé aux clients.')
    where[Op.or] = [{ '$services.id$': { [Op.ne]: null } }]
    filtre.include.push(favorisDuClient(client.id))
  }

  // 1. Combien d’entreprises correspondent en tout. distinct : chacune est comptée une fois, même avec plusieurs services gardés.
  const total = await Entreprise.count({ ...filtre, distinct: true })

  // 2. Lesquelles sont sur la page demandée : la base trie, saute les pages d’avant (offset) et s’arrête à la taille de la page (limit).
  // Le tri par prix utilise le service gardé le moins cher ; une entreprise sans prix passe à la fin.
  const prixMin = fn('MIN', col('services.prix'))
  const lignes = await Entreprise.findAll({
    ...filtre,
    attributes: ['id', [prixMin, 'prixMin']],
    group: ['Entreprise.id'],
    order: [
      ...(estVide(tri) ? [] : [[fn('ISNULL', prixMin), 'ASC'], [prixMin, tri === 'prix_asc' ? 'ASC' : 'DESC']]),
      ['nom', 'ASC'],
    ],
    limit: taille,
    offset: (numero - 1) * taille,
    subQuery: false, // Sans cela, Sequelize met limit dans une sous-requête où la jointure des services n’existe pas.
    raw: true,
  })

  // 3. Le détail de ces entreprises seulement, avec leurs services gardés, remis dans l’ordre de la page.
  const details = await Entreprise.findAll({
    where: { id: lignes.map((ligne) => ligne.id) },
    attributes: ['id', 'nom', 'adresse', 'logo'],
    include: services(['id', 'nom', 'prix'], ['id', 'nom']),
    order: [['services', 'nom', 'ASC']],
  })
  const entreprises = lignes.map(({ id, prixMin }) => ({
    ...details.find((entreprise) => entreprise.id === id).toJSON(),
    prixMin: prixMin === null ? null : Number(prixMin),
  }))

  res.json({ entreprises, total, page: numero, pages: Math.ceil(total / taille) })
})

// Fiche publique : aucune connexion n’est requise. Une entreprise au compte inactif est introuvable.
router.get('/:id', async (req, res) => {
  const id = lireIdentifiant(req.params.id, 'Entreprise introuvable.')
  const entreprise = await Entreprise.findByPk(id, {
    attributes: ['id', 'nom', 'description', 'adresse', 'siteWeb', 'logo'],
    include: { model: User, as: 'utilisateur', attributes: ['actif'] },
  })
  if (!entreprise || !entreprise.utilisateur.actif) throw new HttpError(404, 'Entreprise introuvable.')

  const [disponibilites, services] = await Promise.all([
    Disponibilite.findAll({ where: { entrepriseId: id }, attributes: ['jourSemaine', 'heureDebut', 'heureFin'], order: [['jourSemaine', 'ASC'], ['heureDebut', 'ASC']] }),
    // Un service retiré ou d’une catégorie désactivée n’est plus offert aux clients.
    Service.findAll({
      where: { entrepriseId: id, actif: true },
      attributes: ['id', 'nom', 'description', 'prix', 'duree'],
      include: { model: Categorie, as: 'categorie', attributes: ['id', 'nom'], where: { actif: true } },
      order: [['categorie', 'nom', 'ASC'], ['nom', 'ASC']],
    }),
  ])
  

  // Chaque service a sa propre note, jamais l’entreprise. Sans avis actif, la note est null.
  const notes = await notesParService(services.map((service) => service.id))
  const { utilisateur, ...fiche } = entreprise.toJSON()
  res.json({
    ...fiche,
    disponibilites,
    services: services.map((service) => ({
      ...service.toJSON(),
      noteMoyenne: notes[service.id]?.moyenne ?? null,
      nombreAvis: notes[service.id]?.nombre ?? 0,
    })),
  })
})


export default router
