import { randomUUID } from 'node:crypto'
import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import multer from 'multer'
import HttpError from './HttpError.js'

export const DOSSIER_LOGOS = fileURLToPath(new URL('../../uploads/logos', import.meta.url))
// Logos des entreprises de démonstration, que l’export SQL référence.
export const LOGOS_DEMO = fileURLToPath(new URL('../../seeders/logos', import.meta.url))

const EXTENSIONS = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' }
const FORMAT_REFUSE = 'Format refusé : PNG, JPEG ou WebP seulement.'

// Le serveur choisit le nom du fichier : le nom envoyé par l’utilisateur n’est jamais utilisé.
export const televerserLogo = multer({
  storage: multer.diskStorage({
    destination: DOSSIER_LOGOS,
    filename: (_req, fichier, rappel) => rappel(null, randomUUID() + EXTENSIONS[fichier.mimetype]),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, fichier, rappel) => {
    if (EXTENSIONS[fichier.mimetype]) return rappel(null, true)
    rappel(new HttpError(422, FORMAT_REFUSE, { logo: FORMAT_REFUSE }))
  },
}).single('logo')

// force : un fichier absent (logo de démonstration, par exemple) n’est pas une erreur.
export async function supprimerLogo(nom) {
  if (nom) await rm(join(DOSSIER_LOGOS, nom), { force: true })
}
