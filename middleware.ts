import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

// Middleware di next-intl: rilevamento del locale e redirect con prefisso lingua.
export default createMiddleware(routing);

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
