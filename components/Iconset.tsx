import { FaInstagram, FaYoutube, FaSpotify } from "react-icons/fa";

export default function Iconset() {
  return (
    <div className="flex gap-0 sm:gap-1">
      {/* SNS 아이콘 */}
      <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white">
        <FaInstagram className="w-6 h-6 hover:opacity-70 transition" />
      </a>
      <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white">
        <FaYoutube className="w-6 h-6 hover:opacity-70 transition" />
      </a>
      <a href="https://spotify.com" target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white">
        <FaSpotify className="w-6 h-6 hover:opacity-70 transition" />
      </a>
    </div>
  );
}
