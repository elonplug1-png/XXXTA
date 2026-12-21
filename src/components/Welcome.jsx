import { useEffect, useRef } from "react"
import { Check, Mail } from "lucide-react"
import "./Welcome.css"

export default function Welcome({confirmEmail, name, onContinue}) {
  const modal = useRef(null)
  useEffect(() => {
    const dialog = modal.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const Icon = confirmEmail ? Mail : Check
  return (
    <dialog ref={modal} className="welcome" aria-labelledby="welcome-title"
      aria-describedby="welcome-copy" onCancel={e => {e.preventDefault(); onContinue()}}>
      <img src="/welcome.webp" alt="Jesus extending his arms to a woman in prayer" />
      <div className="welcome-body">
        <span className="welcome-seal"><Icon size={24} aria-hidden="true" /></span>
        <p className="welcome-brand">XXXTA</p>
        <h2 className="font-serif-x" id="welcome-title">
          {confirmEmail ? "Check your email" : "Account created successfully!"}
        </h2>
        <p id="welcome-copy">{confirmEmail
          ? "Open the confirmation link in your email to finish signing up. If you already have an account, sign in below."
          : <>Welcome, {name}. May Jesus guide your steps as you begin this new chapter.</>}</p>
        <button autoFocus onClick={onContinue}>{confirmEmail ? "Go to sign in" : "Set up my profile"}</button>
      </div>
    </dialog>
  )
}
