import LegalPage from "../components/LegalPage";

export default function ContactPage() {
  return (
    <LegalPage title="Contact" showLastUpdated={false}>
      <section>
        <p>
          Have a question, suggestion, or feedback? Send a message to{" "}
          <a
            href="mailto:support@theomnitool.app"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            support@theomnitool.app
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
