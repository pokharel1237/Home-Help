interface Props {
  params: { id: string };
}

export default function ServiceDetailPage({ params }: Props) {
  const { id } = params;

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <h1 className="text-3xl font-bold mb-4">Service Details</h1>
      <p className="text-gray-700">
        You are viewing the page for service ID: <strong>{id}</strong>
      </p>

      <div className="mt-6 p-4 border rounded">
        <p>This is a placeholder. Later this page will show:</p>
        <ul className="list-disc list-inside text-sm text-gray-600 mt-2">
          <li>Service name and description</li>
          <li>List of associated providers</li>
          <li>Ratings or reviews</li>
        </ul>
      </div>
    </div>
  );
}
