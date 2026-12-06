// About: HTML converted to JSX (Steps 14–17).

export default function About() {
  return (
    // Step 15: one root element (a fragment).
    <>
      <h2>About this list</h2>
      {/* The cover image */}
      {/* Step 16: empty tags closed with />. Step 17: className instead of class. */}
      <img src="/favicon.svg" alt="Cover of the list" className="cover" width="64" />
      <p className="intro">
        Five restaurants we order from every week.<br />
        Chosen by our pair.
      </p>
      {/* Step 17: htmlFor instead of for. */}
      <label htmlFor="note">Your note</label>
      <input id="note" type="text" placeholder="Which one is your favourite?" />
      {/* Step 17: style is an object with camelCase names. */}
      <p style={{ color: "gray", fontSize: "14px" }}>Last updated in December</p>
    </>
  );
}
