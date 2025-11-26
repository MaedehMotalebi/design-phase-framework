"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Database,
  ClipboardList,
  Users,
  FileText,
  Layers,
  Settings2,
  Send,
  ListChecks,
  RefreshCcw,
  SlidersHorizontal,
  Target,
  LineChart,
  Download,
  Upload,
  Ruler,
  Factory,
  Building2,
  DollarSign,
  HardHat,
} from "lucide-react";

const MAX_ORDER = 24;

// ---------------------------------------------------------------------------
// Supporting standards / documents (tooltip content) — DESIGN PHASE
// ---------------------------------------------------------------------------

const SUPPORTING_SOURCES = {
  // Developer initiate design + platform reads brief / rules
  "design-intake": [
    {
      type: "Framework",
      label:
        "ISO 19650-4 & ISO 19650-5 – information exchange and security-minded handling in the common data environment",
    },
    {
      type: "Guidance",
      label:
        "UK BIM Framework – information-delivery planning and CDE states (WIP → Shared → Published → Archived)",
    },
    {
      type: "Planning code",
      label:
        "NSW Housing SEPP & Apartment Design Guide – apartment layout, amenity, daylight and ventilation criteria carried from the brief into design",
    },
  ],

  // Platform defines option templates / design directions
  "design-options": [
    {
      type: "Framework",
      label:
        "RIBA Plan of Work – objectives, quality aspirations and strategies expressed as information requirements and acceptance tests",
    },
    {
      type: "Method",
      label:
        "Project Definition Rating Index (PDRI) style completeness checks so that design is not progressed on partial inputs",
    },
  ],

  // EC / OC / IEQ simulations (used for both initial sims and re-sims)
  "design-sims": [
    {
      type: "Standard",
      label:
        "RICS Whole-Life Carbon Assessment (2nd ed.) – upfront and replacement carbon checks for each option",
    },
    {
      type: "Standard",
      label:
        "EN 15804 + A2 & ISO 21930 – life-cycle modules using EPDs (manufacturer-specific → programme average → high-quality generic)",
    },
    {
      type: "Standard",
      label:
        "EN 16798-1 & ASHRAE 55 – indoor-environment categories and adaptive/PMV comfort interpretation for energy and IEQ simulations",
    },
    {
      type: "Review",
      label:
        "Recent BIM–LCA/IEQ integration and rule-based checking syntheses used to shape provenance bundles (e.g. Soust-Verdaguer et al. 2020; Berto et al. 2023)",
    },
  ],

  // Platform builds costed option set
  "design-costed": [
    {
      type: "Guidance",
      label:
        "Early contractor involvement and elemental cost-planning practice to align options with realistic buildability, logistics and procurement",
    },
    {
      type: "Standard",
      label:
        "ISO 19650-4 acceptance criteria applied to cost plans and design options before promotion to Published / Accepted states",
    },
  ],

  // Platform triangulates survey feedback with telemetry
  "design-triangulation": [
    {
      type: "Standard",
      label:
        "WCAG 2.2 – accessibility requirements for web-based surveys, configurators and VR interfaces",
    },
    {
      type: "Checklist",
      label:
        "CHERRIES & AAPOR guidance – consent, completion checks and bias controls for online surveys and experiments",
    },
    {
      type: "Evidence",
      label:
        "Survey-methodology findings on satisficing, non-response and panel effects (e.g. Daikeler et al. 2020; Boyalakuntla et al. 2021)",
    },
  ],

  // Developer design gate
  "design-gate": [
    {
      type: "Framework",
      label:
        "ISO 19650-4 – acceptance states and information-delivery planning for developer and team gates",
    },
    {
      type: "Guidance",
      label:
        "Stage-gate assurance literature on evidence-backed gating and lock-in (e.g. Samset & Volden 2016)",
    },
  ],

  // Design team (Executive)
  "design-team": [
    {
      type: "Framework",
      label:
        "RIBA Plan of Work Stages 2–3 – lead designer roles, information exchanges and coordination duties",
    },
    {
      type: "Standard",
      label:
        "ISO 19650-2 – appointment of designers and information delivery milestones linked to model states",
    },
  ],

  // Early contractor involvement (builder + QS)
  "design-eci": [
    {
      type: "Guidance",
      label:
        "Early Contractor Involvement and alliance-contract guidance on constructability and cost realism",
    },
    {
      type: "Standard",
      label:
        "RICS NRM – order-of-cost estimating and elemental cost planning for option bands",
    },
  ],

  // Specialist consultants (traffic, acoustic, ESD, etc.)
  "design-consultants": [
    {
      type: "Guideline",
      label:
        "Traffic and transport impact assessment guidance for mixed-use and residential projects",
    },
    {
      type: "Guideline",
      label:
        "Acoustic design guidance for multi-residential buildings and relevant planning controls",
    },
    {
      type: "Framework",
      label:
        "ESD rating tools and codes (Green Star, NABERS, WELL, NCC Section J and local planning schemes)",
    },
  ],

  // Operations / FM team
  "ops-team": [
    {
      type: "Standard",
      label:
        "ISO 41001 – facility management management-system requirements for operations planning",
    },
    {
      type: "Guideline",
      label:
        "Post-occupancy and FM guidance emphasising early involvement of operations teams in design reviews",
    },
  ],

  // Residents / target buyers (cost-constrained preference formation)
  "resident-feedback": [
    {
      type: "Standard",
      label:
        "WCAG 2.2 – accessible engagement for residents and prospective buyers",
    },
    {
      type: "Checklist",
      label:
        "CHERRIES & AAPOR – consent, sampling and bias management for online resident studies",
    },
  ],

  // D&C feedback loop gate (also reused for step 17)
  "dac-loop": [
    {
      type: "Contract",
      label:
        "Design & Construct (D&C) contract practice – builder-led design change procedures and responsibilities",
    },
    {
      type: "Guideline",
      label:
        "Guidance on contractor-led value engineering and governance of late design changes",
    },
  ],

  // Write-back to brief and knowledge-hub
  writeback: [
    {
      type: "Principle",
      label:
        "FAIR data principles (findable, accessible, interoperable, reusable) for option records and evidence packs",
    },
    {
      type: "Implementation",
      label:
        "Knowledge Hub as curated library for visualisation (Stage 10) and close-out bundles (Stage 12) that seed the next project",
    },
    {
      type: "Method",
      label:
        "Portfolio-level meta-analytics computing ranked requirements, stability flags and cross-project comparators once sufficient data exist",
    },
  ],

  // Design iteration loop (bounded)
  "design-loop": [
    {
      type: "Practice",
      label:
        "Set-based / lean design – keeping multiple feasible options and converging at governed review gates instead of fixing too early",
    },
    {
      type: "Governance",
      label:
        "Iteration loops explicitly time-boxed (maximum two cycles) and version-controlled so that revisions remain auditable and do not erode gate discipline",
    },
  ],
};

// ---------------------------------------------------------------------------
// DB events (which layers light up at which reveal steps)
// ---------------------------------------------------------------------------

const DB_EVENTS = {
  l1_brief_read: [4],
  l1_brief_addendum: [22],

  l2_feedback_write: [13, 15],
  l2_feedback_read: [15],

  l3_options_write: [6, 18],
  l3_decision_write: [16, 23],

  l4_sims_write: [9, 19],
  l4_sims_read: [11],

  l5_postocc_read: [4],

  l6_learning_read: [4],
  l6_learning_update: [24],

  l7_governance_write: [3, 7, 12, 16, 21],
};

// show DB tags only at the exact step(s) we specify,
// BUT once we reach MAX_ORDER we show all tags at once (final snapshot)
const isDbActive = (eventKey, currentStep) => {
  const triggers = DB_EVENTS[eventKey] || [];
  if (currentStep >= MAX_ORDER) {
    return triggers.length > 0;
  }
  return triggers.includes(currentStep);
};

// ---------------------------------------------------------------------------
// Small UI helpers
// ---------------------------------------------------------------------------

const NumberBadge = ({ n, color = "gray" }) => (
  <span className={`badge-circle badge-${color}`}>{n}</span>
);

const TimeTag = ({ label }) => <span className="time-tag">{label}</span>;

const Card = ({
  color,
  title,
  icon,
  stepNo,
  children,
  supportKey,
  detail,
}) => {
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false); // tap on mobile
  const sources = supportKey ? SUPPORTING_SOURCES[supportKey] : null;
  const showTooltip = (hovered || open) && (detail || sources);

  return (
    <div
      className={`card card-${color}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setOpen((prev) => !prev)}
    >
      <div className="card-header">
        <div className="card-header-left">
          {stepNo != null && <NumberBadge n={stepNo} color={color} />}
          <div className={`card-title card-title-${color}`}>{title}</div>
        </div>
        {icon && <div className="card-icon">{icon}</div>}
      </div>

      {/* Short, always-visible content */}
      {children}

      {/* Hover tooltip: extra explanation + standards/frameworks */}
      {showTooltip && (
        <div className="support-tooltip">
          {detail && (
            <>
              <div className="support-title">Process explanation</div>
              <div className="support-detail">{detail}</div>
            </>
          )}
          {sources && (
            <>
              <div
                className="support-title"
                style={{ marginTop: detail ? 6 : 0 }}
              >
                Supporting standards and frameworks
              </div>
              <ul className="support-list">
                {sources.map((src) => (
                  <li key={src.label}>
                    <span className="support-type">{src.type}:</span>{" "}
                    <span className="support-link">{src.label}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const Step = ({ icon, label, detail, stepNo, supportKey }) => {
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const sources = supportKey ? SUPPORTING_SOURCES[supportKey] : null;
  const showTooltip = (hovered || open) && (detail || sources);

  return (
    <div
      className="step-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setOpen((prev) => !prev)}
    >
      <NumberBadge n={stepNo} color="blue" />
      <div className="step-icon">{icon}</div>
      <div>
        {/* Short label always visible */}
        <div className="step-label">{label}</div>

        {/* Extra explanation + standards only on hover */}
        {showTooltip && (
          <div className="support-tooltip">
            {detail && (
              <>
                <div className="support-title">Process explanation</div>
                <p>{detail}</p>
              </>
            )}
            {sources && (
              <>
                <div
                  className="support-title"
                  style={{ marginTop: detail ? 6 : 0 }}
                >
                  Supporting standards and frameworks
                </div>
                <ul className="support-list">
                  {sources.map((src) => (
                    <li key={src.label}>
                      <span className="support-type">{src.type}:</span>{" "}
                      <span className="support-link">{src.label}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Reveal = ({ order, currentStep, resetToken, children }) => {
  const [hasAppeared, setHasAppeared] = useState(false);

  // When resetToken changes (Replay), forget previous appearance
  useEffect(() => {
    setHasAppeared(false);
  }, [resetToken]);

  useEffect(() => {
    if (!hasAppeared && currentStep >= order) {
      setHasAppeared(true);
    }
  }, [currentStep, hasAppeared, order]);

  return (
    <motion.div
      className="reveal-block"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: hasAppeared ? 1 : 0.15, y: hasAppeared ? 0 : 8 }}
      transition={{ duration: 0.6 }}
    >
      {children}
    </motion.div>
  );
};

// ---------------------------------------------------------------------------
// MAIN COMPONENT – DESIGN PHASE
// ---------------------------------------------------------------------------

export default function DesignPhase_Animated_Numbered() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [deliveryModel, setDeliveryModel] = useState("BTS"); // "BTS" or "BTR"
  const [resetToken, setResetToken] = useState(0);
  const isBTR = deliveryModel === "BTR";

  useEffect(() => {
    if (!isPlaying) return;
    let timeout;

    const tick = () => {
      setCurrentStep((prev) => {
        const next = prev >= MAX_ORDER ? MAX_ORDER : prev + 1;
        return next;
      });
      timeout = window.setTimeout(tick, 1100);
    };

    timeout = window.setTimeout(tick, 900);
    return () => window.clearTimeout(timeout);
  }, [isPlaying]);

  const handleReplay = () => {
    setIsPlaying(false);
    setCurrentStep(0);
    setResetToken((prev) => prev + 1); // force all Reveals to restart
    setTimeout(() => setIsPlaying(true), 80);
  };

  return (
    <div className="phase-page">
      <div className="phase-inner">
        {/* Header */}
        <header className="phase-header">
          <div className="header-left">
            <h1>Phase two — Design</h1>
            <p>
              The developer remains the responsible party. Designers, builders
              and consultants prepare <strong>costed options</strong>; the
              digital platform runs EC/OC/IEQ checks; operations and end users
              engage with realistic trade-offs.
            </p>
            <div className="chip-row">
              <span className="chip">
                Phase time-box: approximately 10–16 weeks
              </span>
              
            </div>
          </div>

          <div className="header-actions">
            <button
              className="btn btn-primary"
              onClick={() => setIsPlaying(true)}
            >
              <Play size={16} />
              <span>Play</span>
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => setIsPlaying(false)}
            >
              <Pause size={16} />
              <span>Pause</span>
            </button>
            <button className="btn btn-secondary" onClick={handleReplay}>
              <RotateCcw size={16} />
              <span>Replay</span>
            </button>
          </div>
        </header>

        {/* Guidance + legend */}
        <div className="guidance-row">
          <div className="guidance-card">
            <h2>How to read this diagram</h2>
            <ol>
              <li>
                Start with the <strong>delivery model gate</strong>, inherited
                from the planning phase.
              </li>
              <li>
                Follow the <strong>numbered steps</strong> from left to right:
                yellow = developer, blue = digital platform, green = design and
                contractor ecosystem, purple = operations and residents.
              </li>
              <li>
                <strong>Short labels</strong> are always visible. Hover on cards
                and steps to see detailed explanations and the standards and
                frameworks used.
              </li>
              <li>
                The right-hand panel shows which{" "}
                <strong>database layers (L1–L7)</strong> are active in design
                and how learning carries forward.
              </li>
            </ol>
          </div>

          <div className="legend-card">
            <h2>Legend &amp; roles</h2>
            <div className="legend-grid">
              <div className="legend-item">
                <span className="legend-dot legend-dev" />
                <span>Developer (responsible at all gates)</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot legend-platform" />
                <span>Digital platform (design engine + database)</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot legend-advisory" />
                <span>
                  Design team, builder, QS, consultants, marketing &amp; sales
                </span>
              </div>
              <div className="legend-item">
                <span className="legend-dot legend-users" />
                <span>Operations (leasing, FM, services) and residents</span>
              </div>
            </div>
            <div className="legend-db">
              <div className="legend-db-row">
                <Download size={14} />
                <span>READ</span>
                <span className="legend-db-desc">Pull from a layer</span>
              </div>
              <div className="legend-db-row">
                <Upload size={14} />
                <span>WRITE</span>
                <span className="legend-db-desc">Add records to a layer</span>
              </div>
              <div className="legend-db-row">
                <RefreshCcw size={14} />
                <span>UPDATE</span>
                <span className="legend-db-desc">
                  Update patterns and decisions
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery model gate + phase overview */}
        <div className="gate-grid">
          <Card
            color="amber"
            title="Delivery model configuration"
            icon={<Ruler />}
            stepNo={1}
          >
            <p className="card-inline">
              The planning choice between{" "}
              <strong>Build to Sell (BTS)</strong> and{" "}
              <strong>Build to Rent (BTR)</strong> carries into design and
              shapes who is involved and how trade-offs are framed.
            </p>
            <div className="delivery-toggle">
              <span>Delivery model:</span>
              <button
                className={`btn-chip ${
                  deliveryModel === "BTS"
                    ? "btn-chip-bts-active"
                    : "btn-chip-bts"
                }`}
                onClick={() => setDeliveryModel("BTS")}
              >
                <Building2 size={12} />
                <span>Build to Sell / strata</span>
              </button>
              <button
                className={`btn-chip ${
                  deliveryModel === "BTR"
                    ? "btn-chip-btr-active"
                    : "btn-chip-btr"
                }`}
                onClick={() => setDeliveryModel("BTR")}
              >
                <Factory size={12} />
                <span>Build to Rent / single owner</span>
              </button>
            </div>
          </Card>

          <Card
            color="blue"
            title="Design phase overview"
            icon={<ClipboardList />}
            stepNo={2}
          >
            <p className="card-inline">
              Designers and consultants prepare options; the digital platform
              runs EC/OC/IEQ and cost checks; operations and end users judge
              costed options; the developer decides.
            </p>
            <ul className="card-list">
              <li>
                Each design direction is linked to a realistic cost or rent
                band.
              </li>
              <li>
                Feedback is triangulated with behavioural and operational data
                before it drives design work.
              </li>
              <li>
                Design loops are bounded in number and time, to protect fees and
                programme.
              </li>
            </ul>
            <TimeTag label="Approx. 10–16 weeks total" />
          </Card>
        </div>

        {/* Main layout */}
        <div className="phase-layout">
          <div className="phase-main">
            <div className="phase-cols">
              {/* Developer column */}
              <div className="phase-col">
                <Reveal
                  order={3}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="yellow"
                    title="Developer — initiate design"
                    icon={<Target />}
                    stepNo={3}
                    supportKey="design-intake"
                    detail={
                      <>
                        <p>
                          Confirms objectives, risk appetite and cost envelope.
                          Designers and consultants prepare options, but{" "}
                          <strong>responsibility rests</strong> with the party
                          that approves them.
                        </p>
                        <ul className="card-list">
                          <li>
                            Re-confirms objectives, constraints and KPI
                            thresholds from the planning brief.
                          </li>
                          <li>
                            Sets budget bands and acceptable premiums for
                            sustainability or amenity moves.
                          </li>
                          <li>
                            Endorses the scope and maximum number of design
                            iterations.
                          </li>
                        </ul>
                        <TimeTag label="3–5 days at the start of the phase" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Confirms objectives, constraints and budget bands before
                      commissioning design work.
                    </p>
                  </Card>
                </Reveal>

                <Reveal
                  order={16}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="yellow"
                    title="Developer design gate"
                    icon={<ListChecks />}
                    stepNo={14}
                    supportKey="design-gate"
                    detail={
                      <>
                        <p>
                          Reviews the costed option set and decides to accept,
                          refine or reject. Insight products from end-user and
                          operations data are reviewed{" "}
                          <strong>before</strong> they trigger design work.
                        </p>
                        <ul className="card-list">
                          <li>
                            Checks alignment with objectives, constraints and
                            KPIs.
                          </li>
                          <li>
                            Compares cost and rent bands for each option,
                            including sustainability and amenity premiums.
                          </li>
                          <li>
                            Records accept/refine/reject in L3 and L7 as a
                            clear decision.
                          </li>
                        </ul>
                        <TimeTag label="2–3 days per design gate" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Formal gate where the developer accepts, refines or
                      rejects the costed option set.
                    </p>
                  </Card>
                </Reveal>

                <Reveal
                  order={21}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="yellow"
                    title="Developer — D&amp;C feedback gate"
                    icon={<HardHat />}
                    stepNo={18}
                    supportKey="dac-loop"
                    detail={
                      <>
                        <p>
                          Controls late Design &amp; Construct changes. Many
                          Australian projects appoint a D&amp;C builder who may
                          alter the design in the last portion of the process.
                        </p>
                        <ul className="card-list">
                          <li>
                            Requires platform checks of EC/OC/IEQ and cost for
                            any builder-proposed change.
                          </li>
                          <li>
                            Balances constructability and procurement realities
                            with resident experience and sustainability
                            commitments.
                          </li>
                          <li>
                            Records accepted changes and rationales in L3/L7 so
                            they are auditable.
                          </li>
                        </ul>
                        <TimeTag label="1–2 weeks near design freeze" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Gate to manage late Design &amp; Construct changes and
                      re-check their impact.
                    </p>
                  </Card>
                </Reveal>
              </div>

              {/* Digital platform column */}
              <div className="phase-col phase-col-wide">
                <Card color="blue" title="Digital platform" icon={<Database />}>
                  <p className="card-inline">
                    Reads the converged brief and learning from prior projects,
                    structures options and runs EC/OC/IEQ and cost checks.
                  </p>

                  <Reveal
                    order={4}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={4}
                      icon={<FileText size={18} />}
                      label="Read brief, POE and rules"
                      detail="Reads L1 (brief), L5 (post-occupancy learning) and L7 (rules and roles) to initialise the design space."
                      supportKey="design-intake"
                    />
                  </Reveal>

                  <Reveal
                    order={5}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={5}
                      icon={<SlidersHorizontal size={18} />}
                      label="Define option templates"
                      detail="Creates a set of structured directions (for example façade concepts, amenity mixes, unit layouts) ready for designers to develop."
                      supportKey="design-options"
                    />
                  </Reveal>

                  <Reveal
                    order={9}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={9}
                      icon={<LineChart size={18} />}
                      label="Run performance simulations"
                      detail="For each direction, calculates embodied and operational carbon, indoor environmental quality and indicative capital and lifecycle costs."
                      supportKey="design-sims"
                    />
                  </Reveal>

                  <Reveal
                    order={11}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={12}
                      icon={<DollarSign size={18} />}
                      label="Build costed option set"
                      detail="Presents each design direction with its cost/rent band and highlights trade-offs between sustainability, amenity and affordability."
                      supportKey="design-costed"
                    />
                  </Reveal>

                  <Reveal
                    order={15}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={13}
                      icon={<ClipboardList size={18} />}
                      label="Triangulate feedback"
                      detail="Combines survey responses, digital engagement data and operational telemetry so that preferences reflect behaviour as well as stated intention."
                      supportKey="design-triangulation"
                    />
                  </Reveal>

                  {/* STEP 15 – PLATFORM LOOP AS NORMAL BLUE STEP */}
                  <Reveal
                    order={17}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={15}
                      icon={<RefreshCcw size={18} />}
                      label="Design iteration loop (bounded)"
                      detail="Up to two iterations: the design team revises options, the platform re-simulates EC/OC/IEQ and cost, operations and residents micro-check the direction, and the developer confirms. Loops are explicitly time-boxed and version-controlled so design does not drift."
                      supportKey="design-loop"
                    />
                  </Reveal>

                  <Reveal
                    order={19}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={16}
                      icon={<RefreshCcw size={18} />}
                      label="Re-simulate revised options"
                      detail="If a gate calls for refinement, re-runs simulations on revised options and appends to the decision log instead of overwriting it."
                      supportKey="design-sims"
                    />
                  </Reveal>

                  <Reveal
                    order={22}
                    currentStep={currentStep}
                    resetToken={resetToken}
                  >
                    <Step
                      stepNo={19}
                      icon={<Upload size={18} />}
                      label="Write back to brief & hub"
                      detail="Updates L1 (design addendum), L3 (decision log), L4 (final metrics) and L6 (patterns and constraints) ready for future projects."
                      supportKey="writeback"
                    />
                  </Reveal>
                </Card>
              </div>

              {/* Design & advisory column */}
              <div className="phase-col">
                <Reveal
                  order={6}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="green"
                    title="Design team (Executive)"
                    icon={<Building2 />}
                    stepNo={6}
                    supportKey="design-team"
                    detail={
                      <>
                        <p>
                          Leads design within the constraints and gates set by
                          the developer and surfaced by the platform.
                        </p>
                        <ul className="card-list">
                          <li>
                            Develops concept and schematic options from the
                            platform-defined directions.
                          </li>
                          <li>
                            Documents design assumptions, risks and dependencies
                            in L3.
                          </li>
                          <li>
                            Coordinates specialist consultants so that their
                            input is visible and traceable.
                          </li>
                        </ul>
                        <TimeTag label="Concept + schematic: 3–6 weeks" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Leads concept and schematic design within the agreed
                      objectives, constraints and iteration limits.
                    </p>
                  </Card>
                </Reveal>

                <Reveal
                  order={7}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="green"
                    title="Early contractor & QS input"
                    icon={<Factory />}
                    stepNo={7}
                    supportKey="design-eci"
                    detail={
                      <>
                        <p>
                          Builder and quantity surveyor review cost plans and
                          constructability early. They can make or break
                          viability by correcting unrealistic assumptions.
                        </p>
                        <ul className="card-list">
                          <li>
                            Validates cost bands and buildability for each
                            option.
                          </li>
                          <li>
                            Flags procurement risks, staging issues and
                            lead-times.
                          </li>
                          <li>
                            Writes structured feedback to L3/L7 so decisions are
                            auditable.
                          </li>
                        </ul>
                        <TimeTag label="1–2 weeks, overlapping schematic design" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Builder and QS review costs and constructability before
                      design is locked.
                    </p>
                  </Card>
                </Reveal>

                <Reveal
                  order={12}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="green"
                    title="Specialist consultants"
                    icon={<Settings2 />}
                    stepNo={8}
                    supportKey="design-consultants"
                    detail={
                      <>
                        <p>
                          Traffic, acoustic, ESD, fire and other specialists
                          have mapped entry and exit points into the process.
                        </p>
                        <ul className="card-list">
                          <li>
                            Contribute discipline-specific criteria to option
                            evaluation.
                          </li>
                          <li>
                            Log constraints (for example loading docks, plant
                            space, noise buffers) in L3 and L7.
                          </li>
                          <li>
                            For mixed-use projects, flag logistics, access and
                            shared services explicitly.
                          </li>
                        </ul>
                        <TimeTag label="Targeted inputs at key milestones" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Traffic, acoustic, ESD and other consultants contribute
                      constraints and criteria at mapped touchpoints.
                    </p>
                  </Card>
                </Reveal>

                {/* STEP 17 – GREEN CARD, LIKE 7 & 8 */}
                <Reveal
                  order={13}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="green"
                    title="Design &amp; Construct feedback loop"
                    icon={<RefreshCcw />}
                    stepNo={17}
                    supportKey="dac-loop"
                    detail={
                      <>
                        <p>
                          When a Design &amp; Construct contractor is engaged,
                          any proposed changes to façade systems, services or
                          layouts trigger a short loop.
                        </p>
                        <ul className="card-list">
                          <li>
                            Builder &amp; QS propose a change with rationale
                            and cost impact.
                          </li>
                          <li>
                            Platform re-checks EC/OC/IEQ and cost for the
                            revised option.
                          </li>
                          <li>
                            Operations team and developer review the proposal
                            against objectives and constraints.
                          </li>
                          <li>
                            Change is accepted or rejected, with a clear record
                            in L3/L7. The loop is time-boxed and version
                            controlled.
                          </li>
                        </ul>
                        <TimeTag label="Short, tightly governed loop near design freeze" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Controls builder-led design tweaks through a short,
                      governed feedback loop.
                    </p>
                  </Card>
                </Reveal>
              </div>

              {/* Operations & residents column */}
              <div className="phase-col">
                <Reveal
                  order={8}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="purple"
                    title="Operations team"
                    icon={<Users />}
                    stepNo={10}
                    supportKey="ops-team"
                    detail={
                      <>
                        <p>
                          Broadens “FM” to the full operations team, including
                          leasing, resident services and property management.
                          These functions see everyday friction and complaints.
                        </p>
                        <ul className="card-list">
                          <li>
                            Reviews maintainability, serviceability and
                            operational risk for each option.
                          </li>
                          <li>
                            Draws on complaint histories and service tickets
                            (L2/L5/L6) to stress-test schemes.
                          </li>
                          <li>
                            Records structured feedback and red flags into L2.
                          </li>
                        </ul>
                        <TimeTag label="Runs alongside resident engagement" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Leasing, services and FM teams stress-test options against
                      everyday operations.
                    </p>
                  </Card>
                </Reveal>

                <Reveal
                  order={14}
                  currentStep={currentStep}
                  resetToken={resetToken}
                >
                  <Card
                    color="purple"
                    title={
                      isBTR
                        ? "Residents & panels (price bands)"
                        : "Target buyer profiles (price bands)"
                    }
                    icon={<Send />}
                    stepNo={11}
                    supportKey="resident-feedback"
                    detail={
                      <>
                        <p>
                          Engagement is framed as{" "}
                          <strong>cost-constrained preference formation</strong>
                          . Participants choose between options with clear
                          cost/rent impacts, rather than unconstrained wish
                          lists.
                        </p>
                        <ul className="card-list">
                          <li>
                            Digital tools expose cost or rent band differences
                            between options.
                          </li>
                          <li>
                            Responses are triangulated with behaviour (amenity
                            bookings, swipes, Wi-Fi presence) before they
                            influence design.
                          </li>
                          <li>
                            Stores structured, versioned feedback in L2, linked
                            to option identifiers.
                          </li>
                        </ul>
                        <TimeTag label="10–21 days per engagement window" />
                      </>
                    }
                  >
                    <p className="card-inline">
                      Residents or target buyers compare options with explicit
                      cost or rent differences.
                    </p>
                  </Card>
                </Reveal>
              </div>
            </div>
          </div>

          {/* Side panel: database layers */}
          <aside className="phase-side">
            <div className="side-card">
              <h2>
                <Layers size={16} />
                <span style={{ marginLeft: 6 }}>Database layers (Design)</span>
              </h2>

              <div className="db-layer">
                <div className="db-layer-head">
                  <span>L1 – Project inputs &amp; design addendum</span>
                  {isDbActive("l1_brief_read", currentStep) && (
                    <span className="db-tag db-tag-read">
                      <Download size={10} /> READ
                    </span>
                  )}
                  {isDbActive("l1_brief_addendum", currentStep) && (
                    <span className="db-tag db-tag-write">
                      <Upload size={10} /> WRITE
                    </span>
                  )}
                </div>
                <p>
                  Converged brief from the planning phase and design addenda.
                  Only the developer can approve changes.
                </p>
              </div>

              <div className="db-layer">
                <div className="db-layer-head">
                  <span>L2 – Operational &amp; resident input</span>
                  {isDbActive("l2_feedback_write", currentStep) && (
                    <span className="db-tag db-tag-write">
                      <Upload size={10} /> WRITE
                    </span>
                  )}
                  {isDbActive("l2_feedback_read", currentStep) && (
                    <span className="db-tag db-tag-read">
                      <Download size={10} /> READ
                    </span>
                  )}
                </div>
                <p>
                  Structured feedback from operations, leasing, resident
                  services and residents used to stress-test schemes.
                </p>
              </div>

              <div className="db-layer">
                <div className="db-layer-head">
                  <span>L3 – Design options &amp; decision log</span>
                  {isDbActive("l3_options_write", currentStep) && (
                    <span className="db-tag db-tag-write">
                      <Upload size={10} /> WRITE
                    </span>
                  )}
                  {isDbActive("l3_decision_write", currentStep) && (
                    <span className="db-tag db-tag-update">
                      <RefreshCcw size={10} /> UPDATE
                    </span>
                  )}
                </div>
                <p>
                  Catalogues design alternatives, revisions, contractor input and
                  the developer’s decisions at each gate.
                </p>
              </div>

              <div className="db-layer">
                <div className="db-layer-head">
                  <span>L4 – Performance &amp; cost data</span>
                  {isDbActive("l4_sims_write", currentStep) && (
                    <span className="db-tag db-tag-write">
                      <Upload size={10} /> WRITE
                    </span>
                  )}
                  {isDbActive("l4_sims_read", currentStep) && (
                    <span className="db-tag db-tag-read">
                      <Download size={10} /> READ
                    </span>
                  )}
                </div>
                <p>
                  EC/OC/IEQ results and indicative capital and lifecycle cost
                  metrics for each option and revision.
                </p>
              </div>

              <div className="db-layer db-layer-passive">
                <div className="db-layer-head">
                  <span>L5 – Post-occupancy performance</span>
                  {isDbActive("l5_postocc_read", currentStep) && (
                    <span className="db-tag db-tag-read">
                      <Download size={10} /> READ
                    </span>
                  )}
                </div>
                <p>
                  Read-only in this phase. POE and operations findings from
                  earlier projects act as constraints and prompts.
                </p>
              </div>

              <div className="db-layer">
                <div className="db-layer-head">
                  <span>L6 – Knowledge hub &amp; patterns</span>
                  {isDbActive("l6_learning_read", currentStep) && (
                    <span className="db-tag db-tag-read">
                      <Download size={10} /> READ
                    </span>
                  )}
                  {isDbActive("l6_learning_update", currentStep) && (
                    <span className="db-tag db-tag-update">
                      <RefreshCcw size={10} /> UPDATE
                    </span>
                  )}
                </div>
                <p>
                  Reusable patterns and “do / do not” rules updated at the end
                  of the phase so the next project starts smarter.
                </p>
              </div>

              <div className="db-layer">
                <div className="db-layer-head">
                  <span>L7 – Governance, roles &amp; standards</span>
                  {isDbActive("l7_governance_write", currentStep) && (
                    <span className="db-tag db-tag-update">
                      <RefreshCcw size={10} /> UPDATE
                    </span>
                  )}
                </div>
                <p>
                  RACI matrices, delivery model settings and documentation of
                  gate decisions, including D&amp;C changes.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
