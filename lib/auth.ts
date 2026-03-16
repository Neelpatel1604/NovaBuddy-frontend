import { Amplify } from "aws-amplify";
import {
  signIn as amplifySignIn,
  signUp as amplifySignUp,
  confirmSignUp as amplifyConfirmSignUp,
  resendSignUpCode as amplifyResendSignUpCode,
  resetPassword as amplifyResetPassword,
  confirmResetPassword as amplifyConfirmResetPassword,
  signOut as amplifySignOut,
  getCurrentUser as amplifyGetCurrentUser,
  fetchAuthSession,
  fetchUserAttributes,
  updateUserAttributes as amplifyUpdateUserAttributes,
  type SignInInput,
  type SignUpInput,
  type ConfirmSignUpInput,
  type ResetPasswordInput,
  type ConfirmResetPasswordInput,
} from "aws-amplify/auth";

Amplify.configure(
  {
    Auth: {
      Cognito: {
        userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID!,
        userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID!,
      },
    },
  },
  { ssr: true }
);

export async function signIn(email: string, password: string) {
  return amplifySignIn({ username: email, password });
}

export async function signUp(
  email: string,
  password: string,
  attributes?: Record<string, string>
) {
  const input: SignUpInput = {
    username: email,
    password,
    options: {
      userAttributes: {
        email,
        ...attributes,
      },
    },
  };
  return amplifySignUp(input);
}

export async function confirmSignUp(email: string, code: string) {
  const input: ConfirmSignUpInput = {
    username: email,
    confirmationCode: code,
  };
  return amplifyConfirmSignUp(input);
}

export async function resendSignUpCode(email: string) {
  return amplifyResendSignUpCode({ username: email });
}

export async function resetPassword(email: string) {
  const input: ResetPasswordInput = { username: email };
  return amplifyResetPassword(input);
}

export async function confirmResetPassword(
  email: string,
  code: string,
  newPassword: string
) {
  const input: ConfirmResetPasswordInput = {
    username: email,
    confirmationCode: code,
    newPassword,
  };
  return amplifyConfirmResetPassword(input);
}

export async function signOut() {
  return amplifySignOut();
}

export async function getCurrentUser() {
  return amplifyGetCurrentUser();
}

export async function getSession() {
  return fetchAuthSession();
}

export async function getAccessToken() {
  const session = await fetchAuthSession();
  return session.tokens?.accessToken?.toString();
}

export async function getUserAttributes() {
  return fetchUserAttributes();
}

export async function updateUserAttributes(
  attributes: Record<string, string>
) {
  const userAttributes: Record<string, string> = {};
  for (const [key, value] of Object.entries(attributes)) {
    userAttributes[key] = value;
  }
  return amplifyUpdateUserAttributes({
    userAttributes,
  });
}

export function isProfileComplete(
  attributes: Record<string, string | undefined>
): boolean {
  return Boolean(
    attributes["custom:company"] &&
      attributes["custom:role"] &&
      attributes["custom:country"]
  );
}
