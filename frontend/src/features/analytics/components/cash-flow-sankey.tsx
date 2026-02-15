"use client";

import { ResponsiveSankey } from "@nivo/sankey";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

interface CashFlowSankeyProps {
    data: {
        nodes: { id: string }[];
        links: { source: string; target: string; value: number }[];
    };
}

export function CashFlowSankey({ data }: CashFlowSankeyProps) {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div className="h-[400px] w-full animate-pulse bg-muted/20" />;

    // Ensure we have data
    if (!data || data.nodes.length === 0 || data.links.length === 0) {
        return (
            <div className="flex h-[400px] items-center justify-center text-muted-foreground">
                No sufficient data for Cash Flow diagram.
            </div>
        );
    }

    const isDark = theme === "dark";

    return (
        <div className="h-[500px] w-full">
            <ResponsiveSankey
                data={data}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                align="justify"
                colors={isDark ? { scheme: "set3" } : { scheme: "category10" }}
                nodeOpacity={1}
                nodeHoverOthersOpacity={0.35}
                nodeThickness={18}
                nodeSpacing={24}
                nodeBorderWidth={0}
                nodeBorderColor={{
                    from: "color",
                    modifiers: [["darker", 0.8]],
                }}
                nodeBorderRadius={3}
                linkOpacity={0.5}
                linkHoverOthersOpacity={0.1}
                linkContract={3}
                enableLinkGradient={true}
                labelPosition="outside"
                labelOrientation="horizontal"
                labelPadding={16}
                labelTextColor={{
                    from: "color",
                    modifiers: [["darker", 1]],
                }}
                theme={{
                    text: {
                        fill: isDark ? "#e2e8f0" : "#334155",
                        fontSize: 12,
                        fontWeight: 600,
                    },
                    tooltip: {
                        container: {
                            background: isDark ? "#1e293b" : "#ffffff",
                            color: isDark ? "#e2e8f0" : "#334155",
                            fontSize: 12,
                            borderRadius: '6px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        },
                    },
                }}
            />
        </div>
    );
}
