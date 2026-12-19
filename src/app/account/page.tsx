import { Account } from "./account";
export const metadata = {
  title: "Account — Atelier",
  robots: { index: false },
};
export default function AccountPage() {
  return (
    <main className="container-prose section-y min-h-[36rem]">
      <h1>Account</h1>
      <Account />
    </main>
  );
}
