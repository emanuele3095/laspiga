"use client";
import dynamic from "next/dynamic";

const ClienteComponent = dynamic(() => import("../../../component/ClienteComponent"), { ssr: false });

export default function Page() {
  return <ClienteComponent />;
}
