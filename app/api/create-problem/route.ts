import { NextRequest, NextResponse } from "next/server";

import { currentUserRole, getCurrentUserData } from "@/modules/auth/actions";
import { UserRole } from "@/prisma/generated/prisma/enums";
import {
    getSandboxLanguageId,
    submitBatchResult,
    pollBatchResult,
} from "@/lib/sandbox";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
    try {
        const userRole = await currentUserRole();
        const user = await getCurrentUserData();

        if (user?.error) {
            return NextResponse.json(
                { error:"User not found" },
                { status: 404 }
            )
        }
        
        if (userRole !== UserRole.ADMIN)
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        
        const {
            title, description, difficulty,
            tags, examples, constraints,
            testCases, codeSnippets, referenceSolutions,
        } = await req.json();

        if (!title || !description || !difficulty || !testCases || !codeSnippets || !referenceSolutions) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 },
            );
        }

        if (!Array.isArray(testCases)) {
            return NextResponse.json(
                { error: "At least one test case is required" },
                { status: 400 },
            );
        }

        for (const language in referenceSolutions) {
            const solutionCode = referenceSolutions[language];

            // 1. get judge0 language id for current language
            const languageId = getSandboxLanguageId(language);

            // 2. prepare judge0 submissions for all test cases
            const submissions = testCases.map(({input, output}) => ({
                source_code: solutionCode,
                language_id: languageId,
                stdin: input,
                expected_output: output
            }));
            
            // 3. submit all test cases in one batch
            const submissionResults = await submitBatchResult(submissions);

            // 4. extract tokens from response
            const tokens = submissionResults.map((res: any) => res.token)

            // 5. poll judge0 until all submissions are done
            const results = await pollBatchResult(tokens);

            // 6. Validate that each test case pass
            for (let i = 0; i < results.length; i++) {
                const result = results[i];

                if (result.status_id !== 3) {
                    return NextResponse.json(
                        {
                            error: `Validation failed for ${language}`,
                            testCase: {
                                input: submissions[i].stdin,
                                actualOutput: results[i].stdout,
                                expectedOutput: submissions[i].expected_output,
                                error: result.stderr || result.compile_output
                            },
                            details: result
                        },
                        { status: 400 }
                    );
                }
                
            }

            const newProblem = prisma.problem.create({
                data: {
                    title,
                    description,
                    difficulty,
                    tags,
                    examples,
                    constraints,
                    testCases,
                    codeSnippets,
                    referenceSolutions,
                    // @ts-ignore
                    userId: user?.id,
                }
            });

            return NextResponse.json(
                {
                    success: true,
                    message: "Problem created successfully",
                    data: newProblem
                },
                { status: 201 }
            )
        }
    } catch (error) {
        console.log("Error occured while creating problem:\n", error);
        return null;
    }
};
