export {};

const response = await fetch("https://example.clavixid.com/machine/graphql", {
  method: "POST",
  headers: {
    authorization: `Bearer ${token}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({
    query:
      "mutation($e:EmailAddress!){ inviteUser(email:$e){ id email expiresAt } }",
    variables: { e: "ada@example.com" },
  }),
});

declare const token: string;
