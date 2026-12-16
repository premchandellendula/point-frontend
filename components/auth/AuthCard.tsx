import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

interface Props {
    title: string;
    description?: string;
    children: React.ReactNode;
    footer?: { text: string; linkText: string; href: string };
}

export function AuthCard({ title, description, children, footer }: Props){
    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle className="text-2xl">{title}</CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent className="space-y-4">
                {children}
                {footer && (
                    <p className="text-center text-sm text-muted-foreground">
                        {footer.text}{" "}
                        <Link href={footer.href} className="font-medium text-foreground underline underline-offset-4">
                            {footer.linkText}
                        </Link>
                    </p>
                )}
            </CardContent>
        </Card>
    )
}