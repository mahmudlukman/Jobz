export interface RootState {
  auth: {
    user: User | null;
  };
}

export interface BusinessLogo {
  public_id: string;
  url: string;
  _id: string;
}
export interface Avatar {
  public_id: string;
  url: string;
  _id: string;
}
export interface Resume {
  public_id: string;
  url: string;
  _id: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: Avatar;
  resume?: Resume;
  companyName?: string;
  companyDescription?: string;
  companyLogo?: Avatar;
  companyWebsite?: string;
  companyLocation?: string;
  role: string;
  isActive?: boolean;
}

export interface ServerError {
  status?: number;
  data?: {
    message?: string;
  };
  message?: string;
}
