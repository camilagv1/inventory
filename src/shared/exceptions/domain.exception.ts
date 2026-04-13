export class DomainException extends Error {
  constructor(
    message: string,
    public readonly statusCode = 422,
  ) {
    super(message);
  }
}
