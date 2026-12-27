import { FormEvent, useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { validateEmail } from "../utils/spatialSearch";
import { RevealBlock } from "./ScrollPrimitives";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setError("Please enter a valid business email address.");
      return;
    }
    setError("");
    setSubscribed(true);
    setEmail("");
  };

  return (
    <section className="py-10 md:py-16 bg-slate-100/90 dark:bg-slate-900/80 border-y border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          <div className="lg:col-span-6 space-y-1.5 sm:space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Technical Briefings · Quarterly Digest</span>
            </div>
            <h2 className="font-display font-bold text-xl md:text-3xl text-slate-950 dark:text-white tracking-tight [text-wrap:balance]">
              Receive geospatial engineering notes &amp; project briefs
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl">
              Practical case studies on PostGIS scaling, ArcGIS Enterprise governance, and LiDAR
              workflows—sent quarterly with zero marketing noise.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribed ? (
              <div className="rounded-xl border border-blue-200 dark:border-blue-500/40 bg-white dark:bg-blue-950/50 p-5 flex items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold text-slate-950 dark:text-white">Subscription confirmed</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      You will receive our next quarterly spatial engineering dispatch.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubscribed(false)}
                  className="text-xs font-medium text-blue-600 dark:text-blue-300 hover:underline whitespace-nowrap shrink-0"
                >
                  Add another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Business email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="name@organization.com"
                    className="flex-1 px-4 py-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 shadow-sm"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm shadow-blue-600/20 whitespace-nowrap shrink-0 transition-colors"
                  >
                    Subscribe
                  </button>
                </div>
                {error ? (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                ) : null}
              </form>
            )}
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
