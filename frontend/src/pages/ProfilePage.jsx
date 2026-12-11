import ResumeUpload from '../components/profile/ResumeUpload.jsx'

export default function ProfilePage() {
  return (
    <section>
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="mt-2 text-gray-600">
        Your program, year of study and other details used for matching will appear here.
      </p>

      {/* <ResumeUpload /> optional upload box for professional profile documents, such as a resume.
      May be implemented if we want to make a resume parser*/ }
    </section>
  )
}
