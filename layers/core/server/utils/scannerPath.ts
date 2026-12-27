// Paths only vulnerability scanners ask for: no route of this site ends or starts like this.
const SCANNER_PATH =
  /\.(?:php\d?|aspx?|jsp|cgi|env|ini|sql|bak|old|swp|log)$|^\/(?:wp-|wordpress(?:\/|$)|xmlrpc|\.git|\.env|\.aws|\.ssh|phpmyadmin|cgi-bin\/|vendor\/)/i

export function isScannerPath(pathname: string): boolean {
  return SCANNER_PATH.test(pathname)
}
