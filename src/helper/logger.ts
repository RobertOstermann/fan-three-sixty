export type LogLevel = "log" | "error" | "warn" | "info" | "debug";

export class Logger {
  private static shouldLog(): boolean {
    return import.meta.env.DEV;
  }

  private static getTimestamp(): string {
    // HH:mm:ss from YYYY-MM-DDTHH:mm:ss.sssZ
    return new Date().toISOString().slice(11, 19);
  }

  public static logWithLevel(
    level: LogLevel,
    message?: any,
    ...optionalParams: any[]
  ) {
    if (!this.shouldLog()) return;

    const timestamp = this.getTimestamp();
    const formattedMessage = `[${timestamp}] ${message}`;

    switch (level) {
      case "log":
        console.log(formattedMessage, ...optionalParams);
        break;
      case "error":
        console.error(formattedMessage, ...optionalParams);
        break;
      case "warn":
        console.warn(formattedMessage, ...optionalParams);
        break;
      case "info":
        console.info(formattedMessage, ...optionalParams);
        break;
      case "debug":
        console.debug(formattedMessage, ...optionalParams);
        break;
    }
  }

  public static log(message?: any, ...optionalParams: any[]) {
    this.logWithLevel("log", message, ...optionalParams);
  }

  public static logDebug(message?: any, ...optionalParams: any[]) {
    this.logWithLevel("debug", message, ...optionalParams);
  }

  public static logInfo(message?: any, ...optionalParams: any[]) {
    this.logWithLevel("info", message, ...optionalParams);
  }

  public static logWarn(message?: any, ...optionalParams: any[]) {
    this.logWithLevel("warn", message, ...optionalParams);
  }

  public static logError(message?: any, ...optionalParams: any[]) {
    this.logWithLevel("error", message, ...optionalParams);
  }

  /** Clears the console, in development only */
  public static clear() {
    if (!this.shouldLog()) return;

    console.clear();
  }
}
