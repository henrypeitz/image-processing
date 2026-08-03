import type { ReactNode } from "react";

/**
 *
 */
export interface LoginPageProps {
  onSwitchToRegister: () => void;
}

export interface RegisterPageProps {
  onSwitchToLogin: () => void;
}

export type LoginFormData = {
  email: string;
  password: string;
};

export type RegisterFormData = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  inviteCode?: string;
};

export type UserData = {
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  username: string;
};

export interface Props {
  children: ReactNode;
}

export interface AuthContextType {
  user: string | null;
  loading: boolean;
  login: (credentials: LoginFormData) => Promise<void>;
  register: (credentials: RegisterFormData) => Promise<void>;
  logout: () => Promise<void>;
}

export interface ThemeContextType {
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}

export type ImageOperation =
  | {
      type: "resize";
      width: number;
      height?: number;
    }
  | {
      type: "rotate";
      angle: number;
    }
  | {
      type: "blur";
      sigma: number;
    }
  | {
      type: "grayscale";
    }
  | {
      type: "flip";
    }
  | {
      type: "flop";
    }
  | {
      type: "tint";
      r: number;
      g: number;
      b: number;
    }
  | {
      type: "compress";
      mimetype: string;
      quality: number;
    }
  | {
      type: "change_format";
      original_mimetype: string;
      new_mimetype: string | null;
    };

export type ToolbarPanel =
  | "resize"
  | "rotate"
  | "effects"
  | "tint"
  | "compress"
  | "format";

export type MimeType = "image/png" | "image/jpeg" | "image/webp";
