import Link from 'next/link';
import { getSession } from '@/lib/session';
import NavLinks from './NavLinks';

const Navbar = async () => {
  const session = await getSession();
  return (
    <header className="border-b border-gray-300 bg-white">
      <div className="max-w-7xl mx-auto py-4 px-4">
        <div className="flex items-center justify-between">
          <Link className="text-2xl sm:text-4xl font-bold text-indigo-500" href="/">Blog site</Link>
          <NavLinks name={session?.name ?? null} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
