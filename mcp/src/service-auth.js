import { randomUUID } from 'node:crypto'

/**
 * Build the password and the ACCESS_CRED value for one caller.
 * The value is base64 of `<username>=<password>`.
 * @param {string} serviceName
 * @returns {{ password: string, credential: string }}
 */
export function serviceAuth (serviceName) {
  const name = String(serviceName || '').trim()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    throw new Error('Error: the service name is lowercase letters, digits, and hyphens.')
  }
  const password = randomUUID()
  const credential = Buffer.from(`${name}=${password}`).toString('base64')
  return { password, credential }
}
