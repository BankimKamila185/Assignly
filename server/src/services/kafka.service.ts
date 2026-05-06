/**
 * MOCK KAFKA SERVICE
 * Simulates an event streaming platform for distributed updates.
 * In production, this would use the 'kafkajs' library.
 */

class MockKafka {
  async produce(topic: string, message: any): Promise<void> {
    const event = {
      eventId: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      topic,
      payload: message
    };
    
    console.log(`[Kafka] Produced to ${topic}:`, JSON.stringify(event, null, 2));
    
    // Simulate async processing
    this.consume(topic, event);
  }

  private async consume(topic: string, event: any): Promise<void> {
    // In production, a separate consumer service would handle this
    setTimeout(() => {
      console.log(`[Kafka] Consumed from ${topic} (EventID: ${event.eventId})`);
    }, 100);
  }
}

export const kafka = new MockKafka();
