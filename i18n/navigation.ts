import {createNavigation} from 'next-intl/navigation';
import {routing} from './routing';

/** API di navigazione consapevoli del locale. */
export const {Link, redirect, usePathname, useRouter, getPathname} = createNavigation(routing);
