import styles from "@/styles/contactPage.module.css";
import { ArrowUpRight, Mail } from "lucide-react";
import { useState } from "react";
import emailjs from "emailjs-com";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const templateParams = {
      name,
      email,
      message,
    };

    emailjs
      .send(
        "service_fhvwi58",
        "template_s8onj3a",
        templateParams,
        "etjm4g6sjy9c4Nw8r"
      )
      .then(() => {
        alert("메시지가 성공적으로 전송되었습니다!");
        setName("");
        setEmail("");
        setMessage("");
      })
      .catch((error) => {
        console.error(error);
        alert("전송 중 오류가 발생했습니다. 다시 시도해주세요.");
      })
      .finally(() => setLoading(false));
  };

  return (
    <main className={`${styles.page} page-gutter`}>
      <div className={styles.layout}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>CONTACT · CALMATO</p>
          <div className={styles.rule} />
          <p className={styles.description}>협업 문의, 궁금한 점, 버그/오류 제보 등이 있다면<br className="hidden sm:block" /> 편하게 남겨주세요. 차분히 읽고 답하겠습니다.</p>
        </header>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formHeader}><h2>메시지 남기기</h2><p>모든 항목을 입력해 주세요.</p></div>
          <div className={styles.fields}>
            <label className={styles.field}>
              <span>이름</span>
              <input type="text" autoComplete="name" placeholder="어떻게 불러드릴까요?" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className={styles.field}>
              <span>이메일</span>
              <input type="email" autoComplete="email" placeholder="답장을 받을 이메일" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
          </div>
          <label className={styles.field}>
            <span>문의 내용</span>
            <textarea placeholder="나누고 싶은 이야기를 자유롭게 적어주세요." value={message} onChange={(e) => setMessage(e.target.value)} rows={6} required />
          </label>
          <div className={styles.formFooter}>
            <p>입력하신 이메일로 답장을 드립니다.</p>
            <button type="submit" disabled={loading}>{loading ? "전송 중..." : "전송하기"}<ArrowUpRight size={17} aria-hidden="true" /></button>
          </div>
        </form>
      </div>
    </main>
  );
}
