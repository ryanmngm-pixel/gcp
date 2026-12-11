import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, HeartPulse, X, IdCard, PenLine, ScrollText, Send, User, Users, Wallet } from "lucide-react";
import { supabase } from "../supabase";
import { agreement, privacyPolicy } from "../pages/registrationTexts";
import { usd } from "../siteData";

// Same questions and show/hide rules as the original form on guatemalachildrensproject.org/volunteer.
const BUCKET = "gcp-registrations";
// Trips, prices and deposits come from the Studio's Trips editor
const tripLabel = (trip) => `${trip.dates} (${usd(trip.price)} per volunteer)`;
const GROUP_POLICY = "I would like to be included on the GCP group policy";
const PAY_CARD = "I wish to pay with credit card or bank account";
const MINOR = "I will be 17 or under at the time of the service trip";
const PASSPORT = {
  current: "I have a current passport. (does not expire within 6 months of the trip return date)",
  applied: "I have applied for a passport",
  none: "I do not have a current passport and have not applied for one",
};
const STATES = ["Alabama","Alaska","American Samoa","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","District of Columbia","Florida","Georgia","Guam","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Northern Mariana Islands","Ohio","Oklahoma","Oregon","Pennsylvania","Puerto Rico","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","U.S. Virgin Islands","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming","Armed Forces Americas","Armed Forces Europe","Armed Forces Pacific"];
const UPLOAD_HINT = "Please upload a copy of the photo page of each volunteer's passport. This is required for registration. If someone does not have a passport yet please include details in the box at the bottom of the page.";
const STEPS = [
  { title: "You & your trip", icon: User },
  { title: "Passport & contact", icon: IdCard },
  { title: "Family", icon: Users },
  { title: "Emergency & medical", icon: HeartPulse },
  { title: "Agreement", icon: ScrollText },
  { title: "Cost & payment", icon: Wallet },
  { title: "Sign", icon: PenLine },
];
// Children 2–6, each revealed by the "Add a child" box under the one before.
const KIDS = [2, 3, 4, 5, 6];
// Current answers, so a switch or choice that reappears shows what was picked before.
const Answers = createContext({});
const BANDS = ["Age 49 and under ($60)", "Age 50–59 ($85)", "Age 60–69 ($95)", "Age 70 or older (priced by quote)"];
const BAND_PRICE = { [BANDS[0]]: 60, [BANDS[1]]: 85, [BANDS[2]]: 95 };
const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 });

function Field({ label, required, hint, children, wide }) {
  return (
    <div className={"gr-field" + (wide ? " gr-wide" : "")}>
      <span className="gr-label">{label}{required && <b aria-hidden="true"> *</b>}</span>
      {hint && <span className="gr-hint">{hint}</span>}
      {children}
    </div>
  );
}

function Input({ label, name, required, hint, k, wide, ...rest }) {
  return (
    <label className={"gr-field" + (wide ? " gr-wide" : "")}>
      <span className="gr-label">{label}{required && <b aria-hidden="true"> *</b>}</span>
      {hint && <span className="gr-hint">{hint}</span>}
      <input name={name || label} required={required} data-k={k} {...rest} />
    </label>
  );
}

function Choice({ label, k, options, required, hint, other, inline }) {
  const current = useContext(Answers)[k];
  return (
    <fieldset className="gr-field gr-wide">
      <legend className="gr-label">{label}{required && <b aria-hidden="true"> *</b>}</legend>
      {hint && <span className="gr-hint">{hint}</span>}
      <div className={"gr-choices" + (inline ? " gr-choices-inline" : "")}>
        {options.map((option) => (
          <label className="gr-choice" key={option}>
            <input type="radio" name={label} value={option} data-k={k} required={required} defaultChecked={k ? current === option : undefined} />
            <span className="gr-tick" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
            <span>{option}</span>
          </label>
        ))}
        {other && (
          <label className="gr-choice">
            <input type="radio" name={label} value="Other" data-k={k} required={required} defaultChecked={current === "Other"} />
            <span className="gr-tick" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
            <span>Other</span>
          </label>
        )}
      </div>
    </fieldset>
  );
}

function Toggle({ label, k, text, required, hint }) {
  const on = useContext(Answers)[k];
  return (
    <div className="gr-field gr-wide">
      {label && <span className="gr-label">{label}{required && <b aria-hidden="true"> *</b>}</span>}
      {hint && <span className="gr-hint">{hint}</span>}
      <label className="gr-toggle">
        <input type="checkbox" name={label || text} value={text} data-k={k} required={required} defaultChecked={Boolean(k && on)} />
        <span className="gr-switch" aria-hidden="true" />
        <span>{text}</span>
      </label>
    </div>
  );
}

function Name({ label, required, parts = ["First", "Middle", "Last", "Suffix"], k }) {
  return (
    <Field label={label} required={required} wide>
      <div className="gr-row">
        {parts.map((part) => (
          <label className="gr-sub" key={part}>
            <input name={label + " — " + part} autoComplete={part === "First" ? "given-name" : part === "Last" ? "family-name" : "off"}
              required={required && (part === "First" || part === "Last")} data-k={k && part === "First" ? k + "First" : k && part === "Last" ? k + "Last" : undefined} />
            <span>{part}</span>
          </label>
        ))}
      </div>
    </Field>
  );
}

function Email({ label, required, k }) {
  return (
    <Field label={label} required={required} wide>
      <div className="gr-row">
        <label className="gr-sub"><input type="email" name={label} autoComplete="email" required={required} data-k={k} /><span>Enter email</span></label>
        <label className="gr-sub"><input type="email" name={label + " (confirm)"} data-confirm={label} required={required} /><span>Confirm email</span></label>
      </div>
    </Field>
  );
}

function Address({ label, required }) {
  return (
    <Field label={label} required={required} wide>
      <div className="gr-row gr-address">
        <label className="gr-sub gr-span"><input name={label + " — Street"} autoComplete="address-line1" required={required} /><span>Street address</span></label>
        <label className="gr-sub gr-span"><input name={label + " — Line 2"} autoComplete="address-line2" /><span>Address line 2</span></label>
        <label className="gr-sub"><input name={label + " — City"} autoComplete="address-level2" required={required} /><span>City</span></label>
        <label className="gr-sub">
          <select name={label + " — State"} autoComplete="address-level1" required={required} defaultValue="">
            <option value="" disabled>Choose…</option>
            {STATES.map((state) => <option key={state}>{state}</option>)}
          </select>
          <span>State</span>
        </label>
        <label className="gr-sub"><input name={label + " — ZIP"} autoComplete="postal-code" inputMode="numeric" required={required} /><span>ZIP code</span></label>
      </div>
    </Field>
  );
}

function Upload({ label, required, hint }) {
  return (
    <label className="gr-field gr-wide gr-upload">
      <span className="gr-label">{label}{required && <b aria-hidden="true"> *</b>}</span>
      {hint && <span className="gr-hint">{hint}</span>}
      <input type="file" name={label} required={required} accept="image/jpeg,image/png,image/heic,image/heif,image/webp,application/pdf" />
    </label>
  );
}

function Reveal({ children }) {
  return <div className="gr-reveal">{children}</div>;
}

function Note({ title, children }) {
  return <div className="gr-note gr-wide">{title && <strong>{title}</strong>}{children}</div>;
}

function Document({ blocks }) {
  return (
    <div className="gr-document gr-wide" tabIndex={0}>
      {blocks.map(([kind, text], index) =>
        kind === "h" ? <h4 key={index}>{text}</h4> : kind === "li" ? <p key={index} className="gr-li">{text}</p> : <p key={index}>{text}</p>
      )}
    </div>
  );
}

// The full policy opens in a card over the form instead of expanding inside it
function PrivacyNote() {
  const [open, setOpen] = useState(false);
  const opener = useRef(null);
  return (
    <div className="gr-field gr-wide">
      <span className="gr-label">Privacy Policy</span>
      <span className="gr-hint">
        Information entered on this form will not be used to send unsolicited email, and will not be sold to a 3rd party. Read our{" "}
        <button type="button" className="gr-policy-link" ref={opener} aria-haspopup="dialog" onClick={() => setOpen(true)}>privacy policy</button>.
      </span>
      {open && <PolicyDialog onClose={() => { setOpen(false); requestAnimationFrame(() => opener.current?.focus()); }} />}
    </div>
  );
}

function PolicyDialog({ onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => { element.close(); document.body.style.overflow = overflow; };
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      className="gr-policy-dialog"
      aria-labelledby="gr-policy-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <header>
        <h2 id="gr-policy-title">Privacy Policy</h2>
        <button type="button" aria-label="Close privacy policy" onClick={onClose} autoFocus><X size={20} aria-hidden="true" /></button>
      </header>
      <Document blocks={privacyPolicy.slice(1)} />
    </dialog>,
    document.body
  );
}

function Signature({ label, required }) {
  const canvas = useRef(null);
  const drawing = useRef(false);
  const [value, setValue] = useState("");

  // Sized on first touch: the pad sits on a hidden step when the page loads, so it measures 0 wide until shown.
  function setup() {
    const el = canvas.current;
    const ratio = window.devicePixelRatio || 1;
    if (el.width === Math.round(el.clientWidth * ratio)) return;
    el.width = Math.round(el.clientWidth * ratio);
    el.height = Math.round(el.clientHeight * ratio);
    const ctx = el.getContext("2d");
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#153d35";
  }

  function point(event) {
    const box = canvas.current.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  }
  function down(event) {
    if (!value) setup();
    drawing.current = true;
    canvas.current.setPointerCapture(event.pointerId);
    const ctx = canvas.current.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(...point(event));
  }
  function move(event) {
    if (!drawing.current) return;
    const ctx = canvas.current.getContext("2d");
    ctx.lineTo(...point(event));
    ctx.stroke();
  }
  function up() {
    if (!drawing.current) return;
    drawing.current = false;
    setValue(canvas.current.toDataURL("image/png"));
  }
  function clear() {
    const el = canvas.current;
    el.getContext("2d").clearRect(0, 0, el.width, el.height);
    setValue("");
  }

  return (
    <div className="gr-field gr-wide gr-signature" data-required={required ? "true" : "false"} data-signed={value ? "true" : "false"}>
      <span className="gr-label">{label}{required && <b aria-hidden="true"> *</b>}</span>
      <canvas ref={canvas} role="img" aria-label={label + " pad. Draw your signature with a mouse or finger."} tabIndex={0}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <input type="hidden" name={label} value={value} data-signature="true" />
      <div className="gr-signature-bar">
        <span>{value ? "Signed" : "Sign above"}</span>
        <button type="button" onClick={clear}>Clear</button>
      </div>
    </div>
  );
}

function Member({ n, v }) {
  const first = n === 1;
  const passKey = "pass" + n;
  return (
    <div className="gr-member">
      <span className="gr-member-badge">Volunteer {n}</span>
      <Name label={first ? "1 Volunteer Spouse or First Minor Child Name (Full name as it is or will be on passport)" : `${n} Volunteer Child (under 18) Name (Full name as it is or will be on passport)`} required k={"m" + n} />
      <Name label={`Volunteer ${n} — Preferred name`} parts={["First"]} />
      {first && <Email label="Volunteer 1 — Email" />}
      {first && <Input label="Volunteer 1 — Phone" type="tel" autoComplete="off" />}
      <Choice label={`Does volunteer ${n} have an active passport?`} k={passKey} options={["Yes", "No"]} required />
      {v[passKey] === "Yes" && (
        <Reveal>
          <Input label={first ? "Volunteer 1 — Passport Number" : `Volunteer ${n} — Minor Child Passport Number`} required wide />
          <Upload label={`Passport upload volunteer ${n}`} required hint={UPLOAD_HINT} />
        </Reveal>
      )}
    </div>
  );
}

function KidChain({ index, v }) {
  const n = KIDS[index];
  if (!n) return null;
  return (
    <>
      <Toggle label={`${n} Add a child (under 18 yrs old)`} k={"add" + n} text="Check box to add a child (under 18 yrs old)" />
      {v["add" + n] && (
        <Reveal>
          <Member n={n} v={v} />
          <KidChain index={index + 1} v={v} />
        </Reveal>
      )}
    </>
  );
}

export default function RegistrationForm({ trips }) {
  const [v, setV] = useState({});
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState("idle");
  const [sigMissing, setSigMissing] = useState(false);
  const steps = useRef([]);
  const top = useRef(null);

  const trip = trips.find((t) => tripLabel(t) === v.trip) ?? trips[0];
  const fullCost = `Trip Cost ${usd(trip.price)} each`;
  const full = v.cost === fullCost;
  // Everyone on this registration, taken from the Family step, so nobody has to count.
  const people = [{ n: 0, name: v.meFirst || "You", kid: false }];
  if (v.family) {
    people.push({ n: 1, name: v.m1First || "Volunteer 1", kid: false });
    for (const n of KIDS) {
      if (!v["add" + n]) break;
      people.push({ n, name: v["m" + n + "First"] || "Volunteer " + n, kid: true });
    }
  }
  const group = full && v.insurance === GROUP_POLICY;
  const bandOf = (person) => (person.kid ? BANDS[0] : v["age" + person.n]);
  const familyQty = people.length >= 3 ? people.length : 0;
  const prevQty = people.filter((person) => v["prev" + person.n]).length;
  const insuranceLines = group
    ? BANDS.slice(0, 3).map((band) => [band, people.filter((person) => bandOf(person) === band).length]).filter(([, n]) => n)
    : [];
  const over70 = group && people.some((person) => bandOf(person) === BANDS[3]);
  const subtotal = (full ? Number(trip.price) : 0) * people.length;
  const insurance = insuranceLines.reduce((sum, [band, n]) => sum + n * BAND_PRICE[band], 0);
  const total = Math.max(0, subtotal - (full ? (familyQty + prevQty) * 100 : 0) + insurance);

  function track(event) {
    const { k } = event.target.dataset;
    if (!k) return;
    setV((current) => ({ ...current, [k]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));
  }

  function validate(index) {
    const el = steps.current[index];
    for (const input of el.querySelectorAll("[data-confirm]")) {
      const original = el.querySelector(`[name="${CSS.escape(input.dataset.confirm)}"]`);
      input.setCustomValidity(original && input.value.trim().toLowerCase() !== original.value.trim().toLowerCase() ? "The two email addresses don't match." : "");
    }
    for (const input of el.querySelectorAll("input, select, textarea")) {
      if (!input.checkValidity()) {
        input.reportValidity();
        return false;
      }
    }
    const unsigned = [...el.querySelectorAll('.gr-signature[data-required="true"][data-signed="false"]')][0];
    setSigMissing(Boolean(unsigned));
    if (unsigned) {
      unsigned.scrollIntoView({ block: "center", behavior: "smooth" });
      unsigned.querySelector("canvas").focus({ preventScroll: true });
      return false;
    }
    return true;
  }

  function go(next) {
    if (next > step && !validate(step)) return;
    setStep(next);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function upload(path, body) {
    const { error } = await supabase.storage.from(BUCKET).upload(path, body, { contentType: body.type, upsert: false });
    if (error) throw error;
    return { file: path };
  }

  async function submit(event) {
    event.preventDefault();
    if (status === "sending") return;
    if (step < STEPS.length - 1) return go(step + 1);
    if (!validate(step)) return;
    const form = event.currentTarget;
    setStatus("sending");

    try {
      const id = crypto.randomUUID();
      const answers = [];
      for (const el of form.elements) {
        if (!el.name || el.name === "website" || el.dataset.confirm) continue;
        if ((el.type === "radio" || el.type === "checkbox") && !el.checked) continue;
        if (el.type === "file") {
          const file = el.files[0];
          if (!file) continue;
          if (file.size > 10 * 1024 * 1024) throw new Error("too-large");
          answers.push([el.name, await upload(`${id}/${answers.length}-${file.name.replace(/[^\w.-]+/g, "_")}`, file)]);
          continue;
        }
        if (el.dataset.signature) {
          if (!el.value) continue;
          const blob = await (await fetch(el.value)).blob();
          answers.push([el.name, await upload(`${id}/${answers.length}-signature.png`, blob)]);
          continue;
        }
        const value = el.value.trim();
        if (value) answers.push([el.name, value]);
      }
      answers.push(["Number of volunteers on this registration form", String(people.length)]);
      if (full) {
        answers.push(["Family discount quantity", String(familyQty)], ["Previous volunteer discount quantity", String(prevQty)]);
        if (group) people.filter((person) => person.kid).forEach((person) => answers.push([`${person.name} — insurance age group`, BANDS[0] + " (under 18)"]));
        answers.push(["Subtotal", money(subtotal)], ["Trip Total", money(total)]);
      }

      const { error } = await supabase.rpc("gcp_submit_registration", {
        p_id: id,
        p_name: `${v.meFirst || ""} ${v.meLast || ""}`.trim(),
        p_email: v.email || "",
        p_answers: answers,
        p_website: form.elements.website.value,
      });
      if (error) {
        setStatus(error.code === "P0001" ? "limit" : "error");
        return;
      }
      setStatus("success");
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      setStatus(error.message === "too-large" ? "too-large" : "error");
    }
  }

  if (status === "success") {
    return (
      <div className="gr-done" ref={top}>
        <img src="/gcp/logo-badge.png" alt="" width="96" height="96" />
        <h2>You're registered. ¡Gracias!</h2>
        <p>We received your registration for the {trip.dates} service trip. Your spot is held once your deposit arrives, and the GCP team will email you with next steps.</p>
        <a className="button" href="/galleries">See past service trips <ArrowRight size={17} /></a>
      </div>
    );
  }

  const last = step === STEPS.length - 1;

  return (
    <Answers.Provider value={v}>
    <form className="gr" onSubmit={submit} onChange={track} noValidate aria-label="Volunteer registration form">
      <div className="gr-progress" ref={top}>
        <ol>
          {STEPS.map(({ title, icon: Icon }, index) => (
            <li key={title} className={index === step ? "is-current" : index < step ? "is-done" : ""}>
              <button type="button" onClick={() => index < step && go(index)} disabled={index > step}
                aria-current={index === step ? "step" : undefined} aria-label={`Step ${index + 1}: ${title}`}>
                {index < step ? <Check size={18} strokeWidth={3} /> : <Icon size={18} />}
              </button>
              <span>{title}</span>
            </li>
          ))}
        </ol>
        <div className="gr-bar"><span style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} /></div>
      </div>

      <div hidden><label>Company<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {/* 1 — You & your trip */}
      <section className="gr-step" hidden={step !== 0} ref={(el) => (steps.current[0] = el)}>
        <header><span>Step 1 of 7</span><h2>Let's get you on the trip</h2></header>
        <Note title="Volunteer registration form">
          This form should only be used to register for a Guatemala service trip and requires a deposit to be valid. Use the <a href="/contact">Contact us</a> page to request other information. Please read and complete this entire form.
        </Note>
        <Name label="Volunteer Name (Full name as it is or will be on your passport)" required k="me" />
        <Name label="Preferred Name" parts={["First"]} />
        <Choice label="Service Trip Date Selection" hint="Select the date you are registering for." k="trip" options={trips.map(tripLabel)} required />
        <PrivacyNote />
        <Choice label="How did you find out about our volunteer trips?" k="found" required other
          options={["Guatemala Children's Project website", "Facebook", "Instagram", "I have volunteered with GCP before", "I was referred by family or friend"]} />
        {v.found === "Other" && <Reveal><Input label="How did you find out about our volunteer trips? (Other)" required wide /></Reveal>}
      </section>

      {/* 2 — Passport & contact */}
      <section className="gr-step" hidden={step !== 1} ref={(el) => (steps.current[1] = el)}>
        <header><span>Step 2 of 7</span><h2>Passport & contact details</h2></header>
        <Choice label="Passport Info" k="passport" required options={[PASSPORT.current, PASSPORT.applied, PASSPORT.none]} />
        {v.passport === PASSPORT.current && (
          <Reveal>
            <Input label="Volunteer Passport Number" required wide />
            <Upload label="Passport upload" required hint="Please upload a copy of the photo page of your passport. This is required for registration. If you do not have a passport yet please include details in the box below." />
          </Reveal>
        )}
        {v.passport === PASSPORT.applied && (
          <Reveal>
            <Input label="You have indicated that you have applied for a passport, please briefly explain." required wide
              hint="Please include the date you submitted the application and an ETA on when you should get it." />
          </Reveal>
        )}
        {v.passport === PASSPORT.none && (
          <Reveal>
            <Note>
              US citizens can go to the following website to apply for a passport:{" "}
              <a href="https://travel.state.gov/content/travel/en/passports/how-apply.html" target="_blank" rel="noopener noreferrer">travel.state.gov</a>.
              For all other countries apply at the appropriate country site. Once you have a current passport please come back here to register for our next volunteer trip.
            </Note>
          </Reveal>
        )}
        <Email label="Volunteer Email" required k="email" />
        <Input label="Volunteer Phone" type="tel" autoComplete="tel" required wide />
        <Address label="Volunteer Physical Address" required />
        <Toggle label="Add a mailing/shipping address if different than above" k="mailing" text="Check box to add a mailing address" />
        {v.mailing && <Reveal><Address label="Mail/Shipping Address if different" /></Reveal>}
        <label className="gr-field gr-wide">
          <span className="gr-label">Please briefly share your story for wanting to volunteer with us.<b aria-hidden="true"> *</b></span>
          <textarea name="Please briefly share your story for wanting to volunteer with us." rows={5} required />
        </label>
      </section>

      {/* 3 — Family */}
      <section className="gr-step" hidden={step !== 2} ref={(el) => (steps.current[2] = el)}>
        <header><span>Step 3 of 7</span><h2>Bringing family along?</h2></header>
        <Toggle label="Add additional family member volunteers" k="family" text="Check box to add spouse and/or minor children"
          hint="Spouse and minor children can be added to this registration. Note: children 18 and over must complete and sign their own separate registration." />
        {v.family && (
          <Reveal>
            <Note title="Family contact info">
              Please enter any spouse or minor (under 18) family members that will be traveling and volunteering with you. If more space is needed please make a second registration form. Adult children will need to complete their own registration form.
            </Note>
            <Member n={1} v={v} />
            <KidChain index={0} v={v} />
            <label className="gr-field gr-wide">
              <span className="gr-label">Please share any useful skills each volunteer may have. (Spanish, construction, woodworking, etc)<b aria-hidden="true"> *</b></span>
              <textarea name="Please share any useful skills each volunteer may have. (Spanish, construction, woodworking, etc)" rows={4} required />
            </label>
          </Reveal>
        )}
      </section>

      {/* 4 — Emergency & medical */}
      <section className="gr-step" hidden={step !== 3} ref={(el) => (steps.current[3] = el)}>
        <header><span>Step 4 of 7</span><h2>Just in case</h2></header>
        <h3 className="gr-group">Emergency contact (first)</h3>
        <Name label="Emergency contact — Someone not traveling with you" parts={["First", "Last"]} required />
        <Input label="Emergency contact — Phone" type="tel" required wide />
        <h3 className="gr-group">Medical contact</h3>
        <Name label="Medical Contact Name (individual or family doctor)" parts={["First", "Last"]} />
        <Input label="Medical contact — Phone" type="tel" wide />
        <h3 className="gr-group">Medical insurance info</h3>
        <div className="gr-row gr-wide gr-three">
          <Input label="Insurance provider" />
          <Input label="Policy #" />
          <Input label="Insurance phone" type="tel" />
        </div>
      </section>

      {/* 5 — Agreement */}
      <section className="gr-step" hidden={step !== 4} ref={(el) => (steps.current[4] = el)}>
        <header><span>Step 5 of 7</span><h2>The expedition agreement</h2></header>
        <Note title="This is a binding agreement">Please read the entire document carefully and make sure all information is correct before signing.</Note>
        <Toggle label="This is a binding agreement" k="readAgreement" required text="Check box to read the entire agreement" />
        {v.readAgreement && <Reveal><Document blocks={agreement} /></Reveal>}
        <Toggle label="Terms agreement" required text="I have read and agree to the terms and agreements of this entire registration form" />
      </section>

      {/* 6 — Cost & payment */}
      <section className="gr-step" hidden={step !== 5} ref={(el) => (steps.current[5] = el)}>
        <header><span>Step 6 of 7</span><h2>Trip cost & payment</h2></header>
        <Choice label="Trip Cost Options Based on Qualifications" k="cost" required options={[fullCost, "I am a scholarship recipient"]} />
        {!full && <div className="gr-sum gr-wide"><span>{people.length} volunteer{people.length > 1 ? "s" : ""} on this registration</span><strong>{money(subtotal)}</strong></div>}
        {full && (
          <Reveal>
            <h3 className="gr-group">Discounts</h3>
            <Note title={familyQty ? "Family discount applied" : "Family discount"}>
              {familyQty
                ? `${familyQty} immediate family members are volunteering together, so each gets $100 off.`
                : "When 3 or more immediate family members volunteer on the same trip, each gets $100 off. Add them in the Family step and it applies automatically."}
            </Note>
            <Field label="Previous volunteer discount" hint="Anyone who has been on a previous GCP service trip gets $100 off. Switch on each person who has." wide>
              <div className="gr-people">
                {people.map((person) => (
                  <Toggle key={person.n} k={"prev" + person.n} text={`${person.name} has been on a GCP service trip before`} />
                ))}
              </div>
            </Field>
            {prevQty > 0 && (
              <Reveal>
                <Input label="To qualify for the previous volunteer $100 discount please include the year you last volunteered with Guatemala Children's Project." wide />
              </Reveal>
            )}

            <Choice label="Emergency Medical Insurance" k="insurance" required
              hint="Each volunteer is required to have emergency medical insurance. You can opt to be included on a group policy with GCP or purchase your own policy."
              options={[GROUP_POLICY, "I will purchase my own policy and provide a copy to GCP"]} />
            {v.insurance === "I will purchase my own policy and provide a copy to GCP" && (
              <Reveal><Note>I agree to purchase my own emergency medical policy and provide a copy of the policy to GCP prior to the service trip.</Note></Reveal>
            )}
            {group && (
              <Reveal>
                <Note title="Pick each volunteer's age">Choose the age each volunteer will be on the last day of the service trip. Children under 18 are on the $60 rate automatically.</Note>
                {people.map((person) => person.kid ? (
                  <div className="gr-kid-rate gr-wide" key={person.n}><span>{person.name}</span><strong>Under 18 · $60</strong></div>
                ) : (
                  <Choice key={person.n} label={`${person.name} — insurance age group`} k={"age" + person.n} required inline options={BANDS} />
                ))}
                {over70 && (
                  <Reveal><Note>We will get an emergency medical policy quote based on the volunteer's age (70 or older) and then we will email the price to you. This will usually be 20–45 days before the trip date.</Note></Reveal>
                )}
              </Reveal>
            )}

            <Note title="Payment details">
              To participate in a volunteer trip with Guatemala Children's Project the cost is {usd(trip.price)} per volunteer. This covers all necessary needs while in Guatemala. Airfare and personal items/needs are additional. A minimum {usd(trip.deposit)} deposit is required to secure your spot. The balance of the trip cost will be due 60 days prior to the trip date. If this deadline has already passed the entire trip cost is due with the registration form. Guatemala Children's Project is a non profit 501(c)(3) organization. Your donations can be tax deductible. Please consult a tax professional for details.
            </Note>
            <div className="gr-receipt gr-wide" aria-label="Cost breakdown">
              <div><span>{people.length} volunteer{people.length > 1 ? "s" : ""} × {usd(trip.price)}</span><b>{money(subtotal)}</b></div>
              {familyQty > 0 && <div><span>Family discount · {familyQty} × $100</span><b>−{money(familyQty * 100)}</b></div>}
              {prevQty > 0 && <div><span>Previous volunteer discount · {prevQty} × $100</span><b>−{money(prevQty * 100)}</b></div>}
              {insuranceLines.map(([band, n]) => (
                <div key={band}><span>Group insurance, {band.replace("Age ", "age ").replace(/ \(.*/, "")} · {n} × ${BAND_PRICE[band]}</span><b>{money(n * BAND_PRICE[band])}</b></div>
              ))}
              {over70 && <div><span>Group insurance, age 70 or older</span><b>Quoted later</b></div>}
            </div>
            <div className="gr-total gr-wide">
              <span>Trip total</span>
              <strong>{money(total)}</strong>
              <small>This total is based on the options you selected while completing this registration. It is not a guarantee until this registration has been completely reviewed by GCP and all applicable discounts have been applied. We will notify you asap if there are any discrepancies.</small>
            </div>

            <Choice label="Payment Options" k="payment" required hint="Your spot is not guaranteed until payment is received."
              options={[PAY_CARD, "I wish to pay by check or cash"]} />
            {v.payment === PAY_CARD && (
              <Reveal>
                <Note title="Important — please read">
                  We use Zeffy to process credit card and bank account transactions. Zeffy charges $0 fees, which allows Guatemala Children's Project to receive 100% of all contributions made. However, there are actual costs to Zeffy for this service so they ask that you include a small amount with each transaction to help offset this cost. This is completely optional but, if you are able to, we do ask that you help so we can continue to receive contributions fee free. As you complete the transaction below under “Summary” you will be asked to add a contribution to help keep the platform 100% free. You can use one of the preset percentages, add a custom amount or if you wish to not add anything then simply put $0 in the custom field. Remember this fee is completely optional and Guatemala Children's Project will not receive any of this additional amount.
                </Note>
                <iframe className="gr-zeffy gr-wide" title="Donation form powered by Zeffy" src="https://www.zeffy.com/en-US/embed/donation-form/86caa4dd-f940-4080-96de-e522f6362504" allow="payment" />
              </Reveal>
            )}
            {v.payment === "I wish to pay by check or cash" && (
              <Reveal>
                <Note title="Pay by check instructions">
                  Please make check payable to “Guatemala Children's Project” and mail it to:
                  <address>Guatemala Children's Project<br />C/O Designer Furniture Gallery<br />170 N 400 E, Suite F<br />St George, UT 84770</address>
                </Note>
              </Reveal>
            )}
          </Reveal>
        )}
      </section>

      {/* 7 — Sign */}
      <section className="gr-step" hidden={step !== 6} ref={(el) => (steps.current[6] = el)}>
        <header><span>Step 7 of 7</span><h2>Sign and you're in</h2></header>
        <Name label="Please type your full name as it appears on your passport. By entering your name and birthdate below you are stating that you agree to the terms of this agreement and are volunteering with Guatemala Children's Project." parts={["First", "Middle", "Last"]} required />
        <Signature label="Volunteer Signature" required />
        <Input label="Volunteer Birthdate" type="date" required wide />
        <Choice label="Age Verification" k="age" required hint="Please verify the age group you will be in at the END of the service trip by making a selection below."
          options={[MINOR, "I will be 18 or older at the time of the service trip"]} />
        {v.age === MINOR && (
          <Reveal>
            <h3 className="gr-group">Parent or legal guardian verification</h3>
            <Input label="For all volunteers under the age of 18 a parent or legal guardian must give authorization. Parent or legal guardian, by entering your name and birthdate below you are stating that you agree with the terms of this agreement and authorize your child to volunteer with Guatemala Children's Project. Please type your full name as it appears on your passport or legal ID."
              hint="Parent or legal guardian full name(s). Please enter all legal guardian names, if applicable (for example, both parents)." required wide />
            <Signature label="Parent or Legal Guardian Signature" required />
            <Signature label="Additional Parent or Legal Guardian Signature (If applicable)" />
          </Reveal>
        )}
        <Toggle label="Terms Agreement" required text="I agree to the privacy policy and terms of this agreement." />
        {sigMissing && <p className="gr-alert gr-wide" role="alert">Please add your signature before continuing.</p>}
      </section>

      <div className="gr-nav">
        {step > 0 && <button type="button" className="gr-back" onClick={() => go(step - 1)}><ArrowLeft size={17} /> Back</button>}
        <button className="button" disabled={status === "sending"}>
          {last ? (status === "sending" ? "Submitting…" : <>Submit registration <Send size={17} /></>) : <>Next: {STEPS[step + 1].title} <ArrowRight size={17} /></>}
        </button>
      </div>
      <div className="gr-status" role="status" aria-live="polite">
        {status === "error" && "We couldn't submit your registration. Check your connection and try again, or reach us through the Contact page."}
        {status === "limit" && "Too many registrations from this email in the last hour. Please try again later."}
        {status === "too-large" && "One of the passport files is over 10 MB. Please upload a smaller photo or PDF."}
      </div>
    </form>
    </Answers.Provider>
  );
}
