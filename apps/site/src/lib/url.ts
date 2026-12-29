/** Semua tautan internal lewat sini, supaya benar di `/` maupun `/<nama-repo>/`. */
export const u = (path = '') => `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}${path.replace(/^\//, '')}`;
