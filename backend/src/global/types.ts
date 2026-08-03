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
  firstName: string;
  lastName: string;
  email: string;
  username: String;
};

export type AuthTokenPayload = {
  userId: string;
  email: string;
  username: string;
};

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
