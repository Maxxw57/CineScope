/** Clé de stockage propre au compte connecté ; sans compte, clé « invité » commune. */
export function userStorageKey(name: string, email?: string | null): string {
  return email ? `${name}:${email}` : name
}

export const isNumber = (value: unknown): value is number => typeof value === "number"
export const isString = (value: unknown): value is string => typeof value === "string"

function parseList<T>(raw: string, isItem: (value: unknown) => value is T): T[] {
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isItem) : []
  } catch {
    return []
  }
}

/**
 * Lit une liste rattachée au compte. Si ce compte n'en a pas encore, l'ancienne
 * liste commune (enregistrée avant la séparation par compte) lui est rattachée
 * une fois pour toutes : elle n'est donc reprise que par un seul compte.
 */
export function readUserList<T>(name: string, email: string | null | undefined, isItem: (value: unknown) => value is T): T[] {
  const own = localStorage.getItem(userStorageKey(name, email))
  if (own !== null) return parseList(own, isItem)
  if (!email) return []

  const shared = localStorage.getItem(name)
  if (shared === null) return []
  const list = parseList(shared, isItem)
  if (writeUserList(name, email, list)) localStorage.removeItem(name)
  return list
}

/** Enregistre la liste du compte ; renvoie `false` si le stockage du navigateur est plein. */
export function writeUserList(name: string, email: string | null | undefined, list: unknown[]): boolean {
  try {
    localStorage.setItem(userStorageKey(name, email), JSON.stringify(list))
    return true
  } catch {
    return false
  }
}
