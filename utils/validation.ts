import * as yup from 'yup';

export const loginSchema = yup.object({
  username: yup.string().min(3, 'Kullanıcı adı en az 3 karakter olmalıdır').required('Kullanıcı adı zorunludur'),
  password: yup.string().min(6, 'Şifre en az 6 karakter olmalıdır').required('Şifre zorunludur'),
});

export const registerSchema = yup.object({
  username: yup.string().min(3, 'Kullanıcı adı en az 3 karakter olmalıdır').required('Kullanıcı adı zorunludur'),
  password: yup.string().min(6, 'Şifre en az 6 karakter olmalıdır').required('Şifre zorunludur'),
  role: yup.string().oneOf(['MEMBER', 'PARENT'], 'Geçersiz rol').required('Rol seçimi zorunludur'),
});

export const noteSchema = yup.object({
  title: yup.string().required('Başlık zorunludur'),
  content: yup.string().required('İçerik zorunludur'),
  lesson: yup.string().required('Ders seçimi zorunludur'),
  topic: yup.string().required('Konu seçimi zorunludur'),
});

export const profileUpdateSchema = yup.object({
  fullName: yup.string().required('Ad soyad zorunludur'),
  bio: yup.string().max(200, 'Biyografi en fazla 200 karakter olabilir'),
});
