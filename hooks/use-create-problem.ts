"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver} from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { toast } from "@/components/ui/toast";
import { problemSchema, defaultFormValues } from "@/modules/problems/schema";
import { SAMPLE_PROBLEMS } from "@/modules/problems/constants/sample-data";

export function useCreateProblem() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [sampleType, setSampleType] = useState("DP");

    const form = useForm({
        resolver: zodResolver(problemSchema),
        defaultValues: defaultFormValues,
    });

    const testCasesArray = useFieldArray({
        control: form.control,
        name: "testCases",
    });

    const tagsArray = useFieldArray({
        control: form.control,
        name: "tags",
    });

    const onSubmit = async (values: typeof defaultFormValues) => {

    };

    const loadSampleData = () => {
        const sampleData = SAMPLE_PROBLEMS[sampleType as keyof typeof SAMPLE_PROBLEMS];
        tagsArray.replace(sampleData.tags.map((tag: any) => tag));
        testCasesArray.replace(sampleData.tags.map((tc: any) => tc));

        // @ts-ignore
        form.reset(sampleData);
    };

    return {
        form,
        testCasesArray,
        tagsArray,
        isLoading,
        sampleType,
        setSampleType,
        onSubmit: form.handleSubmit(onSubmit),
        loadSampleData,
    };
};
