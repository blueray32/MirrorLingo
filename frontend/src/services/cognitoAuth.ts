import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserPool,
} from 'amazon-cognito-identity-js'

export type CognitoTokens = {
  idToken: string
  accessToken: string
  refreshToken: string
}

function pool() {
  const UserPoolId = process.env.NEXT_PUBLIC_USER_POOL_ID
  const ClientId = process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID

  if (!UserPoolId || !ClientId || UserPoolId.includes('your-user-pool') || ClientId.includes('your-user-pool')) {
    throw new Error(
      'Cognito not configured. Set NEXT_PUBLIC_USER_POOL_ID and NEXT_PUBLIC_USER_POOL_CLIENT_ID.'
    )
  }

  return new CognitoUserPool({ UserPoolId, ClientId })
}

export async function signIn(username: string, password: string): Promise<CognitoTokens> {
  const userPool = pool()
  const user = new CognitoUser({ Username: username, Pool: userPool })
  const auth = new AuthenticationDetails({ Username: username, Password: password })

  return await new Promise((resolve, reject) => {
    user.authenticateUser(auth, {
      onSuccess: (session) => {
        resolve({
          idToken: session.getIdToken().getJwtToken(),
          accessToken: session.getAccessToken().getJwtToken(),
          refreshToken: session.getRefreshToken().getToken(),
        })
      },
      onFailure: (err) => reject(err),
      newPasswordRequired: () => reject(new Error('New password required. Use the password-change flow.')),
      mfaRequired: () => reject(new Error('MFA required (not implemented in UI yet).')),
    })
  })
}

export async function signUp(email: string, password: string): Promise<void> {
  const userPool = pool()

  return await new Promise((resolve, reject) => {
    userPool.signUp(email, password, [], [], (err) => {
      if (err) return reject(err)
      return resolve()
    })
  })
}

export async function confirmSignUp(email: string, code: string): Promise<void> {
  const userPool = pool()
  const user = new CognitoUser({ Username: email, Pool: userPool })

  return await new Promise((resolve, reject) => {
    user.confirmRegistration(code, true, (err) => {
      if (err) return reject(err)
      return resolve()
    })
  })
}

export function signOut() {
  try {
    const userPool = pool()
    const user = userPool.getCurrentUser()
    user?.signOut()
  } catch {
    // ignore
  }
}
