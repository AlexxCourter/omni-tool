import LegalPage from "../components/LegalPage";

export default function TermsOfUsePage() {
  return (
    <LegalPage title="Terms of Use">
      <section>
        <h2 className="mb-2 text-xl font-semibold">Acceptance and use</h2>
        <p>
          By accessing or using Omni-Tool, you agree to these terms. Use the site only in
          compliance with applicable laws and do not use it to infringe another person&apos;s
          rights, disrupt the service, or attempt to compromise its security.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Informational tools</h2>
        <p>
          Omni-Tool provides general-purpose utilities for convenience and entertainment.
          Calculations, financial estimates, health or fitness plans, generated content, and
          other outputs are provided for general informational purposes only; they are not
          professional, financial, medical, or other expert advice. Check results independently
          and consult a qualified professional where appropriate. You are responsible for
          deciding whether and how to use any output.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">As-is service and warranties</h2>
        <p>
          Omni-Tool is provided “as is” and “as available,” without warranties of any kind,
          whether express, implied, or statutory, including warranties of accuracy,
          availability, fitness for a particular purpose, and non-infringement, to the extent
          permitted by law. The creator does not promise that the site will be uninterrupted,
          error-free, secure, or suitable for your needs. You use the site and rely on its
          outputs at your own risk.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Limitation of liability</h2>
        <p>
          To the fullest extent permitted by law, Alex DK Courter and the people who help
          maintain Omni-Tool will not be liable for any indirect, incidental, special,
          consequential, exemplary, or punitive damages, or for loss of data, profits, or
          goodwill, arising from or related to your access to or use of (or inability to use)
          the site or its outputs. This includes damage to devices, files, property, or other
          losses resulting from your use of the site. Nothing in these terms excludes
          liability that cannot legally be excluded.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Your responsibility and indemnity</h2>
        <p>
          To the extent permitted by law, you agree to indemnify and hold harmless Alex DK
          Courter and the people who help maintain Omni-Tool from third-party claims,
          liabilities, damages, and reasonable costs arising from your misuse of the site,
          your violation of these terms or applicable law, or your infringement of another
          person&apos;s rights. This does not require you to indemnify anyone for that
          person&apos;s own unlawful conduct or liability that cannot legally be shifted to you.
          You remain responsible for damage or loss caused by your use of the site, subject to
          applicable law.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Changes and contact</h2>
        <p>
          The site or these terms may be changed or discontinued. Updated terms will be posted
          on this page with a revised date. Continued use after an update means you accept the
          revised terms to the extent permitted by law.
        </p>
        <p className="mt-3">
          Questions about these terms?{" "}
          <a
            href="mailto:support@theomnitool.app"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            email us at support@theomnitool.app
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
