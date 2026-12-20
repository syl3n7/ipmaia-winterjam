
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STATUS_PAGE = "https://status.ipmaia-winterjam.pt/";

const MAP = {
  ok: "up",
  maintenance: "maintenance",
  error: "down",
};

const STYLES = {
  up: { color: "text-green-500", label: "All systems operational" },
  down: { color: "text-red-500 animate-pulse", label: "Service outage" },
  maintenance: { color: "text-blue-500", label: "Under maintenance" },
  unknown: { color: "text-gray-400", label: "Status unknown" },
};

const HEART =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

const INNER = {
  // heartbeat line
  up: <path d="M2 12h2l3-3 3 6 3-9 3 6h4" />,
  // X
  down: <path d="M9 8.5l6 6M15 8.5l-6 6" />,
  // pause bars
  maintenance: <path d="M10 8.5v6M14 8.5v6" />,
  // question mark
  unknown: <path d="M9.5 9a2.5 2.5 0 015 0c0 1.5-2.5 2-2.5 3.5M12 15.5v.01" />,
};

const StatusIcon = ({ status }) => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" aria-hidden="true">
    <path d={HEART} fill="currentColor" />
    <g
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {INNER[status]}
    </g>
  </svg>
);

const useStatus = () => {
  const [status, setStatus] = useState("unknown");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/health-check", { cache: "no-store" });
        const data = await res.json(); // 503 still has JSON body
        if (alive) setStatus(MAP[data.status] ?? "unknown");
      } catch {
        if (alive) setStatus("unknown");
      }
    };
    load();
    const id = setInterval(load, 5 * 60_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return status;
};

export const SocialLinks = () => {
  const status = useStatus();
  const { color, label } = STYLES[status];

  return (
    <div className="flex gap-4">

      <Link href="https://ipmaia-winterjam.pt/contact" className="hover:text-gray-900" target="_blank" rel="noopener noreferrer">
        <span className="sr-only">Instagram</span>
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
        </svg>
      </Link>

      <Link href="https://ipmaia-winterjam.pt/contact" className="hover:text-gray-900" target="_blank" rel="noopener noreferrer">
        <span className="sr-only">TikTok</span>
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
        </svg>
      </Link>

      <Link
        href={STATUS_PAGE}
        className={`${color} hover:opacity-80`}
        target="_blank"
        rel="noopener noreferrer"
        title={label}
      >
        <span className="sr-only">Status: {label}</span>
        <StatusIcon status={status} />
      </Link>
    </div>
  );
};