import { Link } from "react-router-dom";
import { FiArrowRight, FiArrowUpRight, FiCheck, FiFileText, FiUploadCloud, FiCheckSquare } from "react-icons/fi";
import { LuSparkles } from "react-icons/lu";

function Wordmark({ hero = false }) {
  return (
    <span className={hero ? "font-bold tracking-[0.035em]" : "font-bold tracking-[0.08em]"}>
      We<span className="text-(--primary)">ZIUQ</span>
    </span>
  );
}

const previewStyles = "w-[min(20vw,290px)] rounded-[20px] border border-(--border) bg-white p-[clamp(15px,1.5vw,24px)] text-left text-[clamp(13px,1vw,15px)] shadow-[0_20px_40px_#3524540d,0_5px_10px_#35245409] motion-safe:animate-drift max-[1131px]:w-[min(270px,80vw)] max-[1131px]:p-5";

function DocumentCard() {
  return (
    <div className={`${previewStyles} -rotate-8 max-[1131px]:-rotate-5`}>
      <div className="flex items-center gap-3">
        <span className="grid justify-items-center text-[10px] font-bold text-(--primary)">
          <FiFileText size={36} strokeWidth={1.4} />PDF
        </span>
        <div className="grow">
          <strong>Study_Notes.pdf</strong>
          <div className="mt-1 text-xs text-(--text-secondary)">Processing document…</div>
        </div>
      </div>
      <div className="my-4 h-1.5 rounded-full bg-violet-100">
        <div className="h-full w-3/4 rounded-full bg-(--primary)" />
      </div>
      <p className="text-center font-medium">Turn your notes into quizzes.</p>
    </div>
  );
}

function QuestionCard() {
  return (
    <div className={`${previewStyles} rotate-7 max-[1131px]:rotate-5 motion-safe:[animation-delay:-4s]`}>
      <div className="flex items-center gap-2 text-xs font-semibold text-(--primary)">
        <LuSparkles size={17} /> AI Generated Question
      </div>
      <p className="my-3 font-semibold">Which organelle produces most of a cell’s ATP?</p>
      {["Nucleus", "Mitochondrion", "Ribosome"].map((answer, index) => (
        <div
          key={answer}
          className={`mt-1.5 flex items-center gap-[9px] rounded-[9px] border px-[9px] py-[5px] text-[12px] ${
            index === 1
              ? "border-[#c4b5fd] bg-[#f5f3ff] text-(--primary-dark)"
              : "border-(--border) text-gray-600"
          }`}
        >
          <span className="font-semibold">{"ABC"[index]}</span>{answer}
          {index === 1 && <FiCheck className="ml-auto" size={15} />}
        </div>
      ))}
    </div>
  );
}

function ProductWorkflow() {
  return (
    <ol
      id="workflow"
      aria-label="Quiz creation workflow"
      className="mx-auto mt-12 flex items-center justify-center text-[13px] font-medium text-gray-600 max-[601px]:items-start max-[601px]:text-[12px]"
    >
      {[
        [FiUploadCloud, "Upload Materials"],
        [LuSparkles, "Generate with AI"],
        [FiCheckSquare, "Create Quiz"],
      ].map(([Icon, label], index) => (
        <li key={label} className="flex items-center gap-2 max-[601px]:flex-1 max-[601px]:flex-col max-[601px]:text-balance">
          {index > 0 && <span className="mr-1.5 ml-3.5 h-px w-[clamp(18px,2.5vw,44px)] bg-[#d6cbea] max-[601px]:hidden" />}
          <Icon aria-hidden className="flex-none text-[19px] text-(--primary)" />
          {label}
        </li>
      ))}
    </ol>
  );
}

function LandingFooter() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-(--border) bg-(--background)">
      <div className="pointer-events-none absolute inset-x-[3%] top-0 -z-10 opacity-[0.028] [mask-image:linear-gradient(black_30%,transparent)]" aria-hidden="true">
        <svg viewBox="0 0 1000 220">
          <text y="180" fontSize="230" fontWeight="700" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="var(--text-primary)">We<tspan fill="var(--primary)">ZIUQ</tspan></text>
        </svg>
      </div>
      <div className="mx-auto max-w-[1440px] px-[6%] text-sm text-gray-600">
        <div className="grid gap-8 pb-14 pt-[max(64px,13vw)] sm:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="text-2xl text-(--text-primary)"><Wordmark /></div>
            <p className="mt-4 max-w-80 leading-6">Smarter quiz creation, powered by AI. Making assessments simpler, faster, and more accessible.</p>
          </div>
          <div>
            <h2 className="mt-[5px] mb-[18px] text-base font-semibold text-(--text-primary)">Product</h2>
            <a href="#workflow" className="hover:text-(--primary)">Quiz Creation</a>
          </div>
          <div>
            <h2 className="mt-[5px] mb-[18px] text-base font-semibold text-(--text-primary)">Connect</h2>
            <a href="https://github.com/vantaramsriram-lab/WeZIUQ" className="inline-flex items-center gap-1 hover:text-(--primary)">GitHub <FiArrowUpRight aria-hidden /></a>
          </div>
        </div>
        <p className="border-t border-(--border) py-7">© {new Date().getFullYear()} WeZIUQ. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="relative isolate bg-[linear-gradient(var(--background),white_60%)] text-(--text-primary) [&_a:focus-visible]:outline-3 [&_a:focus-visible]:outline-offset-5 [&_a:focus-visible]:outline-(--primary-dark)">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(#dad9ec_1px,transparent_1.3px)] bg-size-[21px_21px] bg-top [mask-image:radial-gradient(ellipse_66%_62%_at_50%_0%,black_25%,transparent)]"
      />
      <header className="mx-auto max-w-[1680px] px-[5%] py-7 text-2xl"><Wordmark /></header>
      <main className="relative mx-auto grid min-h-[clamp(670px,84svh,980px)] max-w-[1680px] content-center justify-items-center px-[5%] pt-16 pb-[110px] text-center max-[601px]:pt-[42px] max-[601px]:pb-[76px]">
        <div className="w-[min(100%,48vw)] motion-safe:animate-arrive max-[1131px]:w-[min(100%,620px)]">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-4 py-2 text-sm font-medium text-(--primary-dark) shadow-sm">
            <LuSparkles aria-hidden size={17} /> AI-Powered Quiz Creation
          </div>
          <h1 className="mt-6 mb-3.5 pl-[0.035em] text-[clamp(100px,9.4vw,150px)] leading-[1.15] max-[1131px]:text-[clamp(48px,18vw,114px)]">
            <Wordmark hero />
          </h1>
          <p className="text-[clamp(1.25rem,3vw,2.75rem)] font-semibold leading-tight tracking-tight">Create smarter. Quiz better.</p>
          <p className="mx-auto mt-5 max-w-[56ch] text-[clamp(1rem,1.3vw,1.2rem)] leading-relaxed text-pretty text-gray-600">
            Turn your study materials into meaningful quizzes with AI. Create, manage, and conduct assessments effortlessly — all in one place.
          </p>
          <Link
            to="/auth"
            className="group mt-8 inline-flex items-center gap-3.5 rounded-full bg-(--primary) px-8 py-4 font-semibold text-white shadow-[0_8px_22px_#7c3aed35] hover:bg-(--primary-dark) motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-98"
          >
            Get Started
            <FiArrowRight aria-hidden size={20} className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1" />
          </Link>
          <ProductWorkflow />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[3.5%] inset-y-0 flex items-center justify-between max-[1131px]:static max-[1131px]:mt-[68px] max-[1131px]:flex-wrap max-[1131px]:justify-center max-[1131px]:gap-11 max-[601px]:gap-[42px]"
        >
          <DocumentCard />
          <QuestionCard />
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
