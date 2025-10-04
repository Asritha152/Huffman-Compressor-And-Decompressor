import { MinPriorityQueue } from '@datastructures-js/priority-queue';

export class Node {
  constructor(val, freq, left = null, right = null) {
    this.val = val;
    this.freq = freq;
    this.left = left;
    this.right = right;
  }
}

export class Compressor {
  constructor(fileName, fileContent) {
    this.root = null;
    this.mappings = {};
    this.fileName = fileName;
    this.fileContent = fileContent;
    this.frequencies = this.getFrequencies(fileContent);
    this.buildHuffmanTree(this.frequencies);
    this.stats={ originalSize: fileContent.length * 8, compressedSize: 0 };
  }
  getBinaryString() {
    let binaryString = '';
    for (let i = 0; i < this.fileContent.length; i++) {
      const char = this.fileContent[i];
      binaryString += this.mappings[char];
    }
    return binaryString;
  }

  createHuffmanBin() {
    let binaryString = this.getBinaryString();
    const padding = (8 - (binaryString.length % 8)) % 8;
    binaryString += '0'.repeat(padding);

    const dataBytes = new Uint8Array(binaryString.length / 8);
    for (let i = 0; i < binaryString.length; i += 8) {
      const byte = binaryString.slice(i, i + 8);
      dataBytes[i / 8] = parseInt(byte, 2);
    }

    const header = { mappings: this.mappings, padding };
    const headerBytes = new TextEncoder().encode(JSON.stringify(header));
    console.log("headerBytes:", headerBytes);
    
    const headerLength = headerBytes.length;

    const headerLenBytes = new Uint8Array([
      (headerLength >> 24) & 255,
      (headerLength >> 16) & 255,
      (headerLength >> 8) & 255,
      headerLength & 255
    ]);
    this.stats.compressedSize = dataBytes.length * 8 + headerBytes.length * 8 + 32; 
    const blob = new Blob([headerLenBytes, headerBytes, dataBytes], { type: 'application/octet-stream' });
    console.log("blob:", blob);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = this.fileName + '.bin';
    a.click();
  }

  buildHuffmanTree(frequencies) {
    const pq = new MinPriorityQueue(node => node.freq );
    for (const [char, freq] of Object.entries(frequencies)) {
      pq.enqueue(new Node(char, freq));
    }

    while (pq.size() > 1) {
      const left = pq.dequeue()
      const right = pq.dequeue()
      const parent = new Node(left.val + right.val, left.freq + right.freq, left, right);
      pq.enqueue(parent);
    }

    this.root = pq.dequeue();     
    this.getMappings(this.root, this.mappings, '');
  }

  getMappings(root, mappings, code) {
    if (!root) return;
    if (!root.left && !root.right) {
      this.mappings[root.val] = code;
      return;
    }
    this.getMappings(root.left, mappings, code + '0');
    this.getMappings(root.right, mappings, code + '1');
  }

  getFrequencies(fileContent) {
    const frequencies = {};
    for (let i = 0; i < fileContent.length; i++) {
      const c = fileContent[i];
      frequencies[c] = (frequencies[c] || 0) + 1;
    }
    return frequencies;
  }
}
