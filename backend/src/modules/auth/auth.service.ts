import * as argon2 from "argon2";
import {
  AlreadyRegisteredError,
  AppError,
  AuthenticationError,
} from "../../global/errors.js";
import { User } from "../user/user.model.js";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

import type { LoginFormData, RegisterFormData } from "../../global/types.js";

function buildUserData(user: {
  full_name: string;
  email: string;
  username: string;
}) {
  return {
    name: user.full_name,
    email: user.email,
    username: user.username,
  };
}

export async function loginUser(data: LoginFormData) {
  const user = await User.findOne({ email: data.email }).select(
    "+passwordHash",
  );

  if (!user) {
    throw new AuthenticationError();
  }

  const passwordMatches = await argon2.verify(
    user?.passwordHash,
    data.password,
  );

  if (!passwordMatches) {
    throw new AuthenticationError();
  }

  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      username: user.username,
    },
    env.jwtSecret!,
    {
      expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
    },
  );

  const userData = buildUserData(user);

  return { token: token, user: userData };
}

export async function getUserById(userId: string) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AuthenticationError();
  }

  return buildUserData(user);
}

export async function registerUser(data: RegisterFormData) {
  if (
    env.registerInviteCode &&
    data.inviteCode !== env.registerInviteCode
  ) {
    throw new AppError({
      message: "Código de convite inválido.",
      statusCode: 403,
      code: "INVALID_INVITE_CODE",
    });
  }

  const user = await User.findOne({ email: data.email });

  if (user) {
    throw new AlreadyRegisteredError();
  }

  const username = `${data.firstName.toLowerCase()}_${data.lastName.toLowerCase()}`;

  let finalUsername = username;
  let i = 0;

  while (await User.exists({ username: finalUsername })) {
    i++;
    finalUsername = `${username}${i}`;
  }

  try {
    const hash = await argon2.hash(data.password);

    const user = await User.create({
      full_name: `${data.firstName} ${data.lastName}`,
      username: finalUsername,
      email: data.email,
      passwordHash: hash,
    });

    if (!user) {
      throw new AppError({
        message:
          "O usuário recém cadastrado não pode ser encontrado. Tente fazer login ou contate o suporte.",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        username: user.username,
      },
      env.jwtSecret!,
      {
        expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
      },
    );

    const userData = buildUserData(user);

    return { token: token, user: userData };
  } catch (err) {
    throw new AppError({
      message:
        "Não foi possível concluir o cadastro. Tente novamente mais tarde.",
    });
  }
}
