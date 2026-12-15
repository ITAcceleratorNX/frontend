import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext.jsx';

const KK_TO_RU = {
  '/kk': '/',
  '/kk/individual-storage': '/individual-storage',
  '/kk/cloud-storage': '/cloud-storage',
  '/kk/storage-room': '/storage-room',
  '/kk/moving': '/hranenie-pri-pereezde',
};

/**
 * Old /kk URLs → same RU page + switch UI locale to Kazakh (in-place language).
 */
export default function KkRouteRedirect() {
  const { pathname } = useLocation();
  const { setLocale } = useLocale();
  const target = KK_TO_RU[pathname] || '/';

  useEffect(() => {
    setLocale('kk');
  }, [setLocale, pathname]);

  return <Navigate to={target} replace />;
}
