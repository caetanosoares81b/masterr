"use client"
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const useAuth = (allowedRoles: string[]) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('userRole');
      setUserRole(role);
      setIsLoading(false);

      if (!role || !allowedRoles.includes(role)) {
        router.push('/not-authorized');
      }
    }
  }, [router, allowedRoles]);

  return { userRole, isLoading };
};

export default useAuth;
