export default class HttpError extends Error {
  constructor(status, message, erreurs) {
    super(message)
    this.status = status
    this.erreurs = erreurs
  }
}
