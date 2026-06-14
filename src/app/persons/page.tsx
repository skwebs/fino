import { PersonRepository } from "@/repositories/person.repository";
import { PersonService } from "@/services/person.service";
import PersonsPageClient from "./PersonsPageClient";

const USER_ID = "default-user-id";

export default async function PersonsPage() {
  const personRepo = new PersonRepository();
  const personService = new PersonService();
  const persons = await personRepo.findAllByUserId(USER_ID);

  const balances = await Promise.all(
    persons.map(p => personService.calculateOutstandingBalance(USER_ID, p.id))
  );

  return <PersonsPageClient persons={persons} balances={balances} />;
}
