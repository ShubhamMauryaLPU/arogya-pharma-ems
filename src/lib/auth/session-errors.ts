/** Distinguish a rejected credential from an authentication service outage. */
export class SessionUnavailableError extends Error {
  constructor() {
    super("Authentication service is temporarily unavailable. Your session has not been cleared. Please retry.");
    this.name = "SessionUnavailableError";
  }
}

export class SessionRefreshRequiredError extends Error {
  constructor() {
    super("The access token needs renewal.");
    this.name = "SessionRefreshRequiredError";
  }
}
