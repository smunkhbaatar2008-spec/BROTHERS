"use client";

import { useActionState, useState } from "react";
import { addReview } from "@/actions/account";
import { FormMessage, Note, SubmitButton, TextArea } from "@/components/ui/form";
import { StarIcon } from "@/components/ui/icons";

export function ReviewForm({ productId }: { productId: string }) {
  const [state, action] = useActionState(addReview, null);
  const [rating, setRating] = useState(0);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="panel space-y-4">
      <h3 className="text-xl font-bold">Үнэлгээ бичих</h3>
      <FormMessage state={state} />
      <input type="hidden" name="productId" value={productId} />
      <fieldset>
        <legend className="label">Таны үнэлгээ</legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="grid size-11 cursor-pointer place-items-center rounded-full text-blue transition-transform hover:scale-110 has-focus-visible:outline-3 has-focus-visible:outline-blue">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <StarIcon className="size-7" filled={n <= rating} />
              <span className="sr-only">{n} од</span>
            </label>
          ))}
        </div>
        <Note error={state?.errors?.rating} />
      </fieldset>
      <TextArea label="Сэтгэгдэл" name="comment" required maxLength={1000} error={state?.errors?.comment} />
      <SubmitButton>Нийтлэх</SubmitButton>
    </form>
  );
}
