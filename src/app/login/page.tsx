import { signIn } from "@/lib/auth";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="w-full max-w-sm space-y-6 p-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">memograss</h1>
          <p className="mt-2 text-sm text-zinc-500">메모하고, 잔디를 심으세요</p>
        </div>
        <form
          action={async () => {
            "use server";
            await signIn("kakao", { redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FEE500] py-3 px-4 font-medium text-[#191919] transition-colors hover:bg-[#FDD835]"
          >
            카카오로 시작하기
          </button>
        </form>
      </div>
    </div>
  );
}
