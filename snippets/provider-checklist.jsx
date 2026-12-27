export const ProviderChecklist = (props) => (
  <details className="cc-provider-checks">
    <summary>{props.label}</summary>
    <ol>
      <li>{props.region}</li>
      <li>{props.tools}</li>
      <li>{props.cost}</li>
    </ol>
    <p>{props.existing} {props.children}</p>
  </details>
);
