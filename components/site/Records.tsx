import type { CSSProperties } from "react";

const RECORDS = [
  { icon: "ic-users", value: 17, suffix: "+", label: "Satisfied clients" },
  { icon: "ic-office", value: 2, suffix: "", label: "Tech companies worked with, with appreciation" },
  { icon: "ic-code", value: 2, suffix: "y", label: "Development experience" },
];

export function Records() {
  return (
    <section id="records">
      <p className="kick rv" />
      <h2 className="rv">
        Rec<span>ords</span>
      </h2>
      <div className="rec rv">
        {RECORDS.map((record, index) => (
          <div className="rcd" style={{ "--i": index } as CSSProperties} key={record.label}>
            <span className="ric">
              <svg>
                <use href={`#${record.icon}`} />
              </svg>
            </span>
            <div className="rtx">
              <div className="rnum">
                <span data-n={record.value}>0</span>
                {record.suffix}
              </div>
              <p>{record.label}</p>
            </div>
            <i className="rbar" />
          </div>
        ))}
      </div>
    </section>
  );
}
