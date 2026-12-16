import Link from "next/link";

export function AuthFooter({ text, linkText, href }: { text: string; linkText: string; href: string }) {
    return (
        <p className="text-center text-sm text-stone-600 dark:text-stone-400">
        {text}{" "}
            <Link href={href} className="font-medium text-purple-700 underline-offset-2 hover:underline dark:text-purple-400">
                {linkText}
            </Link>
        </p>
    );
}