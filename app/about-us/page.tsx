import LegalPage from "../components/LegalPage";

export default function AboutUsPage() {
  return (
    <LegalPage title="About Us" showLastUpdated={false}>
      <section>
        <h2 className="mb-2 text-xl font-semibold">About Omni-Tool</h2>
        <p>
          Omni-Tool is a collection of convenient, browser-based mini-tools for everyday
          tasks, creativity, and fun. The goal is to make useful utilities easy to find and
          use in one place.
        </p>
        <p className="mt-3">
          Omni-Tool is distributed under the{" "}
          <a
            href="https://github.com/AlexxCourter/omni-tool/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            MIT License
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">About the Creator</h2>
        <h3 className="mb-2 text-lg font-semibold">Alex Courter</h3>
        <p>
          I am a passionate developer, creator, and storyteller with a love for building
          innovative solutions and crafting engaging narratives. With years of experience
          in software development, I specialize in creating seamless user experiences and
          robust applications.
        </p>
        <p className="mt-3">
          When I&apos;m not coding, you&apos;ll find me writing fiction, exploring new
          technologies, or sharing my knowledge through technical blog posts. I believe in
          the power of continuous learning and the importance of giving back to the developer
          community.
        </p>
        <p className="mt-3">
          Currently, I&apos;m focused on full-stack development with modern frameworks,
          building scalable applications, and exploring the intersection of technology and
          creative writing. I&apos;m always excited to take on new challenges and collaborate
          on interesting projects.
        </p>
      </section>
    </LegalPage>
  );
}
