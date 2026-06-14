import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Il plugin di next-intl collega ./i18n/request.ts al runtime di Next.
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  reactStrictMode: true
};

export default withNextIntl(nextConfig);
