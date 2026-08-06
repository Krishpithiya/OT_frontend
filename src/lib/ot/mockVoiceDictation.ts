import type { OtCase } from "@/types/ot";

/** Minimum dictation segments streamed during mock voice (each ~1.8s apart). */
export const MIN_VOICE_DICTATION_CHUNKS = 8;

/** Realistic surgeon dictation chunks streamed ~1.8s apart (mock voice-to-text) */
export function getMockDictationChunks(c: OtCase): string[] {
  const sx = c.surgeryName.toLowerCase();
  const dx = c.admittingDiagnosis;

  if (c.specialty === "Neurosurgery" || sx.includes("craniotomy") || sx.includes("tumour") || sx.includes("tumor")) {
    return [
      `Indication: ${dx} with mass effect, progressive neurological deficit, and failed conservative management; planned maximal safe resection with neuromonitoring.`,
      "After informed consent and WHO checklist, patient positioned supine with head fixed in Mayfield three-pin holder, neck slightly extended, turned approximately 30 degrees to the left.",
      "Standard chlorhexidine prep and sterile drape. Right pterional craniotomy through a question-mark incision; temporalis reflected; burr holes connected; bone flap elevated and stored in antibiotic saline.",
      "Dura opened in C-shaped fashion with tack-up sutures. Brain mildly tense; cerebrospinal fluid released from sylvian fissure to relax brain.",
      "Tumour encountered in temporal lobe — firm, moderately vascular, with a reasonable arachnoid plane from surrounding eloquent cortex.",
      "Internal debulking performed with cavitron ultrasonic aspirator; tumour capsule dissected circumferentially; subtotal resection achieved with gross total debulking of enhancing component.",
      "Hemostasis secured with bipolar cautery, Surgicel, and Floseal; no violation of ventricular system; motor and speech mapping stable throughout.",
      "Estimated blood loss four hundred and fifty millilitres; closing count correct after one needle accounted for following cavity search and surgeon verification.",
      "Specimen sent fresh to histopathology labelled brain tumour segment one; margins marked with suture for orientation.",
      "Dura closed watertight with dural substitute patch; bone flap replaced and secured with miniplates; temporalis and scalp closed in layers with Vicryl and staples.",
      "No immediate intraoperative complications. Patient extubated smoothly and transferred to ICU for hourly GCS, pupil, and limb neurology observations.",
    ];
  }

  if (sx.includes("turp") || sx.includes("prostate")) {
    return [
      `Indication: ${dx} with severe lower urinary tract symptoms, elevated post-void residual, and failed medical management including alpha-blocker therapy.`,
      "Patient placed in lithotomy position under spinal anaesthesia; antibiotic prophylaxis given; standard prep and drape with sterile field maintained.",
      "22 French cystoscope introduced per urethra; urethra inspected — no stricture; bladder entered; prostatic urethra and bladder neck examined.",
      "26 French resectoscope introduced with continuous irrigation; median lobe identified and resected from bladder neck toward verumontanum in chips.",
      "Lateral lobes resected systematically from one side to the other; capsule identified at all resections; verumontanum preserved as landmark.",
      "Haemostasis achieved with rollerball coagulation at bladder neck and resection bed; prostatic chips evacuated with Ellik evacuator.",
      "Clear urine return on irrigation; estimated blood loss one hundred and fifty millilitres; no capsular perforation or extravasation noted.",
      "22 French three-way Foley catheter inserted with 30 ml balloon; continuous bladder irrigation commenced at rate to keep urine rose-coloured.",
      "Prostatic chips sent to histopathology in separate containers; no intraoperative complications; patient haemodynamically stable throughout.",
      "Patient transferred to PACU in stable condition with post-operative orders for irrigation, haemoglobin check, and urology review in the morning.",
    ];
  }

  if (sx.includes("chole") || sx.includes("laparoscopic")) {
    return [
      `Indication: ${dx} with recurrent biliary colic and ultrasound-confirmed cholelithiasis; consent obtained for laparoscopic cholecystectomy.`,
      "Patient supine under general anaesthesia; NG tube and Foley optional per anaesthesia; antibiotic prophylaxis administered.",
      "Pneumoperitoneum established via Veress needle at umbilicus to 12 mmHg; no entry-related complications.",
      "10 mm umbilical port and three 5 mm working ports placed under direct vision in standard configuration.",
      "Calot's triangle dissected meticulously; cystic duct and artery identified; critical view of safety achieved before any clipping.",
      "Cystic duct and artery clipped with titanium clips and divided; gallbladder dissected from liver bed with hook diathermy in avascular plane.",
      "Gallbladder placed in endobag and retrieved through umbilical port; liver bed inspected and haemostasis confirmed.",
      "Estimated blood loss approximately 50 millilitres; no bile leak or retained stones; ports closed with Vicryl and skin glue.",
      "No intraoperative complications; patient extubated and transferred to recovery with standard post-cholecystectomy orders.",
    ];
  }

  if (sx.includes("append")) {
    return [
      `Indication: Acute appendicitis confirmed on CT; ${dx}; consent for laparoscopic appendectomy.`,
      "General anaesthesia induced; patient supine; abdomen prepped and draped; antibiotic prophylaxis given.",
      "Pneumoperitoneum to 12 mmHg via umbilical port; two additional 5 mm ports placed in left iliac fossa and suprapubic region.",
      "Inflamed, non-perforated appendix identified in right iliac fossa; adhesions gently divided with atraumatic grasper.",
      "Mesoappendix divided with bipolar energy device along appendiceal wall; base mobilised for stapler application.",
      "Appendiceal base stapled and divided with endoscopic linear stapler; appendix placed in retrieval bag.",
      "Appendix retrieved; peritoneal cavity irrigated with warm saline; haemostasis confirmed; no faecolith or free pus.",
      "Ports removed under vision; fascial defects closed where appropriate; skin closed with subcuticular suture.",
      "Estimated blood loss minimal; no complications; patient to PACU with clear fluids when awake and analgesia as required.",
    ];
  }

  if (sx.includes("knee") || sx.includes("arthroplasty")) {
    return [
      `Indication: ${dx} with end-stage osteoarthritis, failed conservative management including physiotherapy and intra-articular injections.`,
      "Patient supine on operating table; tourniquet applied to thigh; general or spinal anaesthesia per anaesthesia team.",
      "Medial parapatellar approach; joint entered; synovitis debrided; ACL and PCL status documented.",
      "Femoral and tibial cuts performed using navigation protocol; sizing trials performed; range of motion and stability assessed.",
      "Patella prepared and resurfaced; trial components satisfactory with good tracking and balanced flexion-extension gaps.",
      "Pulsatile lavage performed; cement applied to femoral, tibial, and patellar components; implants impacted and held until cured.",
      "Final range of motion 0 to 110 degrees; stable in varus-valgus and AP planes; haemostasis achieved before closure.",
      "Estimated blood loss 300 millilitres; drain not used; wound closed in layers with Vicryl and staples; compressive dressing applied.",
      "No complications; tourniquet time within acceptable limits; patient to PACU with DVT prophylaxis and physiotherapy referral.",
    ];
  }

  return [
    `Indication: ${dx}. Planned procedure: ${c.surgeryName}. Risks, benefits, and alternatives discussed; informed consent documented.`,
    "Patient positioned appropriately for procedure; WHO surgical safety checklist completed with entire team.",
    "Standard surgical site preparation with chlorhexidine; sterile drape applied; time-out performed before incision.",
    `${c.surgeryName} commenced and performed according to standard institutional technique without unplanned deviation.`,
    "Dissection carried out in anatomical planes; haemostasis maintained throughout with electrocautery as required.",
    "Critical steps completed as planned; operative field inspected; no unexpected findings requiring change in procedure.",
    "Counts performed and correct at closure; sponge and needle counts reconciled with scrub nurse.",
    "Estimated blood loss two hundred millilitres; specimens sent to laboratory as clinically indicated.",
    "Wound closed in anatomical layers; dressing applied; no immediate intraoperative complications documented.",
    c.icuPostOp
      ? "Patient transferred to ICU intubated for post-operative monitoring, haemodynamic support, and serial clinical assessment."
      : "Patient extubated and transferred to PACU in stable condition with standard post-operative orders and analgesia plan.",
  ];
}

export type MockVoiceSession = {
  stop: () => void;
};

/** Collapse whitespace so voice transcript stays one continuous paragraph. */
export function toSingleParagraph(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function appendChunk(existing: string, chunk: string): string {
  const base = toSingleParagraph(existing);
  const next = chunk.trim();
  if (!base) return next;
  if (!next) return base;
  return `${base} ${next}`;
}

/**
 * Simulates voice recognition: appends one chunk every ~1.8s with interim preview.
 * All text is kept as a single flowing paragraph (no line breaks between chunks).
 */
export function startMockVoiceDictation(
  c: OtCase,
  initialText: string,
  onUpdate: (fullText: string, interimLine: string) => void,
  onDone: () => void,
): MockVoiceSession {
  const chunks = getMockDictationChunks(c);
  let index = 0;
  let accumulated = toSingleParagraph(initialText);
  let stopped = false;
  let chunkTimer: ReturnType<typeof setTimeout> | null = null;
  let interimTimer: ReturnType<typeof setInterval> | null = null;

  const finish = () => {
    if (stopped) return;
    stopped = true;
    if (chunkTimer) clearTimeout(chunkTimer);
    if (interimTimer) clearInterval(interimTimer);
    onUpdate(accumulated, "");
    onDone();
  };

  const scheduleNext = () => {
    if (stopped || index >= chunks.length) {
      finish();
      return;
    }

    const chunk = chunks[index];
    let charIdx = 0;
    const words = chunk.split(" ");

    interimTimer = setInterval(() => {
      if (stopped) return;
      charIdx = Math.min(charIdx + 2, words.length);
      const partial = words.slice(0, charIdx).join(" ");
      const interim = appendChunk(accumulated, partial);
      onUpdate(accumulated, interim + (charIdx < words.length ? "…" : ""));
    }, 120);

    chunkTimer = setTimeout(() => {
      if (interimTimer) clearInterval(interimTimer);
      if (stopped) return;
      accumulated = appendChunk(accumulated, chunk);
      index += 1;
      onUpdate(accumulated, "");
      scheduleNext();
    }, 1800);
  };

  scheduleNext();

  return { stop: finish };
}
