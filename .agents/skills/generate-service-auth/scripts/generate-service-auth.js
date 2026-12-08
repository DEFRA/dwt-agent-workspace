import { randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'

/**
 * Build the password and the ACCESS_CRED value for one caller.
 * The value is base64 of `<username>=<password>`.
 * @param {string} serviceName
 * @returns {{ password: string, credential: string }}
 */
export function serviceAuth (serviceName) {
  const name = String(serviceName || '').trim()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    throw new Error('Usage: node generate-service-auth.js <service-name>\nThe service name is lowercase letters, digits, and hyphens.')
  }
  const password = randomUUID()
  const credential = Buffer.from(`${name}=${password}`).toString('base64')
  return { password, credential }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
    const { password, credential } = serviceAuth(argv[0] || '')
    console.log(`Password=${password}`)
    console.log(`Base64Credential=${credential}`)
  })(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
