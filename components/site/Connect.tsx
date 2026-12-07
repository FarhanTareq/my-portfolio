const SOCIALS = [
  {
    name: "LinkedIn",
    handle: "Farhan Tareq",
    href: "https://www.linkedin.com/in/farhan-tareq",
    icon: "in",
  },
  {
    name: "GitHub",
    handle: "FarhanTareq",
    href: "https://github.com/FarhanTareq",
    icon: "gh",
  },
  {
    name: "Facebook",
    handle: "FarhanTareqProfile",
    href: "https://www.facebook.com/FarhanTareqProfile",
    icon: "fb",
  },
];

export function Connect() {
  return (
    <section id="connect">
      <p className="kick rv">Stay in touch</p>
      <h2 className="rv">
        Let’s <span>connect</span>
      </h2>
      <div className="grid">
        {SOCIALS.map((social) => (
          <div className="card soc rv" key={social.name}>
            <span className="ic" style={{ background: "#0f1a3d" }}>
              <svg>
                <use href={`#${social.icon}`} />
              </svg>
            </span>
            <div>
              <b>{social.name}</b>
              <small>{social.handle}</small>
            </div>
            <a className="btn sm" href={social.href} target="_blank" rel="noopener">
              Follow
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
