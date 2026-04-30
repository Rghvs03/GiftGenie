import Link from "next/link";
import Image from "next/image";
import { BsInstagram } from "react-icons/bs";
import { FaXTwitter } from "react-icons/fa6";

export function Footer() {
  return (
    <footer className="bg-[#111111] text-white py-16">
      <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-1">
          <Link href="/" className="mb-4 inline-flex items-center gap-2">
            <Image
              src="/images/GiftGenie_Logo.png"
              alt="GiftGenie"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <span className="font-serif text-2xl font-bold tracking-tight text-neon leading-none">
              GiftGenie
            </span>
          </Link>
          <p className="text-gray-400 text-xs mt-2">
            © 2026 GiftGenie Inc. Curating moments with precision.
          </p>
          <div className="flex space-x-4 mt-6">
            <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
              <span className="sr-only">Twitter</span>
              <FaXTwitter className="text-white/80" />
            
            </div>
            <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
              <span className="sr-only">Instagram</span>
              <BsInstagram className="text-white/80" />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider mb-6 uppercase text-gray-300">
            Company
          </h3>
          <ul className="space-y-4 text-sm text-gray-400">
            <li>
              <Link href="/ethics" className="hover:text-neon transition">
                AI Ethics
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-neon transition">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-neon transition">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider mb-6 uppercase text-gray-300">
            Support
          </h3>
          <ul className="space-y-4 text-sm text-gray-400">
            <li>
              <Link href="/shipping" className="hover:text-neon transition">
                Shipping
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-neon transition">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/returns" className="hover:text-neon transition">
                Returns
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider mb-6 uppercase text-gray-300">
            Newsletter
          </h3>
          <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
            <input
              type="email"
              placeholder="Email"
              className="bg-transparent border-none focus:outline-none text-sm px-4 w-full text-white placeholder-gray-500"
            />
            <button className="bg-neon text-primary-dark rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap hover:bg-neon/90 transition cursor-pointer">
              Join
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
