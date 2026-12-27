import Head from "next/head";
export default function Missing() {
  return (
    <>
      <Head>
        <title>Page not found</title>
      </Head>
      <main className="wrap prose">
        <h1>Page not found</h1>
        <a href="/">Return to HF Fabrication →</a>
      </main>
    </>
  );
}
